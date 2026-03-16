const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const geminiService = require('../services/geminiService');
const { calculateCompositeScore } = require('../services/rankingService');
const db = require('../db/database');

router.post('/generate-questions', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'seeker') return res.status(403).json({ error: 'Seekers only' });

        const { interviewId } = req.body;

        const interview = db.prepare(`
            SELECT i.*, j.title, p.skills 
            FROM interviews i
            JOIN jobs j ON i.job_id = j.id
            JOIN profiles p ON i.user_id = p.user_id
            WHERE i.id = ? AND i.user_id = ?
        `).get(interviewId, req.user.id);

        if (!interview) return res.status(404).json({ error: 'Interview not found' });

        const questionsArr = await geminiService.generateQuestions(interview.title, interview.skills);

        db.prepare('UPDATE interviews SET questions = ?, status = ?, started_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(JSON.stringify(questionsArr), 'in_progress', interviewId);

        res.json({ questions: questionsArr });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/evaluate', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'seeker') return res.status(403).json({ error: 'Seekers only' });

        const { interviewId, answers } = req.body;

        const interview = db.prepare(`
            SELECT i.*, j.title, p.skills, p.experience_years
            FROM interviews i
            JOIN jobs j ON i.job_id = j.id
            JOIN profiles p ON i.user_id = p.user_id
            WHERE i.id = ? AND i.user_id = ?
        `).get(interviewId, req.user.id);

        if (!interview) return res.status(404).json({ error: 'Interview not found' });

        // Update answers
        db.prepare('UPDATE interviews SET answers = ?, status = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(JSON.stringify(answers), 'completed', interviewId);

        const questionsArr = JSON.parse(interview.questions);
        const qaPairsStr = questionsArr.map((q, idx) => `Q: ${q}\nA: ${answers[idx] || 'No answer'}`).join('\n\n');

        const evalResult = await geminiService.evaluateInterview(interview.title, qaPairsStr, interview.experience_years, interview.skills);

        // Fetch resume score
        const analysis = db.prepare('SELECT score FROM resume_analyses WHERE user_id = ? ORDER BY analyzed_at DESC LIMIT 1').get(req.user.id);
        const resumeScore = analysis ? analysis.score : 50; // Default if none found

        const compositeScore = calculateCompositeScore(resumeScore, evalResult.technicalScore, evalResult.communicationScore, evalResult.confidenceScore);

        // Insert report
        const reportId = db.prepare(`
            INSERT INTO interview_reports (interview_id, user_id, job_id, technical_score, communication_score, confidence_score, composite_score, strengths, weaknesses, recommendation, summary)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            interviewId, req.user.id, interview.job_id,
            evalResult.technicalScore, evalResult.communicationScore, evalResult.confidenceScore,
            compositeScore,
            JSON.stringify(evalResult.strengths), JSON.stringify(evalResult.weaknesses), evalResult.recommendation, evalResult.summary
        ).lastInsertRowid;

        // Update application status
        db.prepare('UPDATE applications SET status = ? WHERE id = ?').run('evaluated', interview.application_id);

        // return the newly created report
        const finalReport = db.prepare('SELECT * FROM interview_reports WHERE id = ?').get(reportId);
        finalReport.strengths = JSON.parse(finalReport.strengths);
        finalReport.weaknesses = JSON.parse(finalReport.weaknesses);

        res.json(finalReport);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
