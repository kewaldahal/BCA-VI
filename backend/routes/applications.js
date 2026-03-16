const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const db = require('../db/database');

router.post('/', authenticateToken, (req, res) => {
    try {
        if (req.user.role !== 'seeker') return res.status(403).json({ error: 'Seekers only' });

        const { jobId } = req.body;

        // Insert application
        const appId = db.prepare('INSERT INTO applications (user_id, job_id, status) VALUES (?, ?, ?)')
            .run(req.user.id, jobId, 'applied').lastInsertRowid;

        // Auto-create interview record
        const intId = db.prepare('INSERT INTO interviews (application_id, user_id, job_id, status) VALUES (?, ?, ?, ?)')
            .run(appId, req.user.id, jobId, 'pending').lastInsertRowid;

        res.json({ applicationId: appId, interviewId: intId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/', authenticateToken, (req, res) => {
    try {
        const apps = db.prepare(`
            SELECT a.*, j.title, j.company 
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE a.user_id = ?
            ORDER BY a.applied_at DESC
        `).all(req.user.id);

        res.json(apps);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
