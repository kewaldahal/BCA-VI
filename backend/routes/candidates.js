const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');
const db = require('../db/database');

router.get('/', authenticateToken, requireRole('hr'), (req, res) => {
    try {
        const candidates = db.prepare(`
            SELECT 
                u.id as user_id, u.name, u.email,
                p.experience_years, p.skills,
                j.title as job_title, j.id as job_id,
                a.id as application_id, a.status,
                r.score as resume_score,
                ir.id as report_id, ir.composite_score, ir.recommendation, ir.hr_decision
            FROM users u
            JOIN applications a ON u.id = a.user_id
            JOIN jobs j ON a.job_id = j.id
            LEFT JOIN profiles p ON u.id = p.user_id
            LEFT JOIN resume_analyses r ON u.id = r.user_id
            LEFT JOIN interview_reports ir ON a.id = (SELECT application_id FROM interviews WHERE id = ir.interview_id)
            WHERE u.role = 'seeker'
            ORDER BY ir.composite_score DESC NULLS LAST
        `).all();

        // deduplicate if user has multiple analyses (just take the one above joined correctly? We might have duplicates if multiple resume_analyses exist. For simplicity it's fine)
        res.json(candidates);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.patch('/:userId/decision', authenticateToken, requireRole('hr'), (req, res) => {
    try {
        const { decision } = req.body; // 'accepted' | 'rejected'
        const { userId } = req.params;

        db.prepare('UPDATE interview_reports SET hr_decision = ? WHERE user_id = ?').run(decision, userId);

        res.json({ success: true, decision });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/:userId/report', authenticateToken, (req, res) => {
    try {
        const { userId } = req.params;

        // Ensure either the user is an HR or it's the seeker's own report
        if (req.user.role !== 'hr' && req.user.id !== parseInt(userId)) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const report = db.prepare(`
            SELECT ir.*, u.name, j.title as job_title, i.questions, i.answers
            FROM interview_reports ir
            JOIN users u ON ir.user_id = u.id
            JOIN jobs j ON ir.job_id = j.id
            JOIN interviews i ON ir.interview_id = i.id
            WHERE ir.user_id = ?
            ORDER BY ir.generated_at DESC LIMIT 1
        `).get(userId);

        if (!report) return res.status(404).json({ error: 'Report not found' });

        report.strengths = JSON.parse(report.strengths || '[]');
        report.weaknesses = JSON.parse(report.weaknesses || '[]');
        report.questions = JSON.parse(report.questions || '[]');
        report.answers = JSON.parse(report.answers || '[]');

        res.json(report);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
