const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const db = require('../db/database');

router.post('/', authenticateToken, (req, res) => {
    try {
        // auth required (seeker)
        if (req.user.role !== 'seeker') {
            return res.status(403).json({ error: 'Only seekers can update profile' });
        }

        const { phone, location, experience_years, education, skills, resume_text } = req.body;

        const existing = db.prepare('SELECT id FROM profiles WHERE user_id = ?').get(req.user.id);

        if (existing) {
            db.prepare(`
                UPDATE profiles 
                SET phone=?, location=?, experience_years=?, education=?, skills=?, resume_text=?
                WHERE user_id = ?
            `).run(
                phone, location, experience_years,
                JSON.stringify(education), JSON.stringify(skills), resume_text,
                req.user.id
            );
        } else {
            db.prepare(`
                INSERT INTO profiles (user_id, phone, location, experience_years, education, skills, resume_text)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `).run(
                req.user.id, phone, location, experience_years,
                JSON.stringify(education), JSON.stringify(skills), resume_text
            );
        }

        res.json({ message: 'Profile saved successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/', authenticateToken, (req, res) => {
    try {
        const profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.user.id);
        if (!profile) return res.status(404).json({ error: 'Profile not found' });

        profile.education = JSON.parse(profile.education || '[]');
        profile.skills = JSON.parse(profile.skills || '[]');

        res.json(profile);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
