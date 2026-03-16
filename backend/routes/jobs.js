const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const geminiService = require('../services/geminiService');
const db = require('../db/database');

router.get('/', (req, res) => {
    try {
        const jobs = db.prepare('SELECT * FROM jobs WHERE is_active = 1 ORDER BY created_at DESC').all();
        // parse required_skills
        jobs.forEach(j => j.required_skills = JSON.parse(j.required_skills || '[]'));
        res.json(jobs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/match', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'seeker') {
            return res.status(403).json({ error: 'Access denied' });
        }

        const { resumeAnalysisId } = req.body;

        const analysis = db.prepare('SELECT * FROM resume_analyses WHERE id = ? AND user_id = ?').get(resumeAnalysisId, req.user.id);
        if (!analysis) return res.status(404).json({ error: 'Analysis not found' });

        const profile = db.prepare('SELECT skills FROM profiles WHERE user_id = ?').get(req.user.id);
        if (!profile) return res.status(404).json({ error: 'Profile not found' });

        const jobs = db.prepare('SELECT id, title, required_skills, experience_required FROM jobs WHERE is_active = 1').all();

        // Let Claude do the matching
        const jobListStr = JSON.stringify(jobs.map(j => ({
            id: j.id,
            title: j.title,
            skills: j.required_skills,
            exp: j.experience_required
        })));

        const matches = await geminiService.matchJobs(profile.skills, analysis.score, jobListStr);

        // Sort matches by score desc
        matches.sort((a, b) => b.matchScore - a.matchScore);

        // Fetch full job data correctly
        const result = matches.map(m => {
            const fullJob = db.prepare('SELECT * FROM jobs WHERE id = ?').get(m.jobId);
            return {
                ...fullJob,
                required_skills: JSON.parse(fullJob.required_skills || '[]'),
                matchScore: m.matchScore,
                matchReason: m.matchReason
            };
        });

        res.json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
