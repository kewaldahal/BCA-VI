const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const geminiService = require('../services/geminiService');
const db = require('../db/database');

router.post('/analyze', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'seeker') return res.status(403).json({ error: 'Seekers only' });

        const profile = db.prepare('SELECT resume_text, skills, experience_years FROM profiles WHERE user_id = ?').get(req.user.id);
        if (!profile || !profile.resume_text) {
            return res.status(400).json({ error: 'Profile or resume text missing' });
        }

        const analysis = await geminiService.analyzeResume(profile.resume_text, profile.skills, profile.experience_years);

        const insertId = db.prepare(`
            INSERT INTO resume_analyses (user_id, score, strengths, suggestions, top_skills, seniority_level)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            req.user.id,
            analysis.score,
            JSON.stringify(analysis.strengths),
            JSON.stringify(analysis.suggestions),
            JSON.stringify(analysis.topSkills),
            analysis.seniorityLevel
        ).lastInsertRowid;

        res.json({ id: insertId, ...analysis });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during resume analysis' });
    }
});

module.exports = router;
