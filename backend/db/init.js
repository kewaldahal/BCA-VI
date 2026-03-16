const db = require('./database');
const bcrypt = require('bcrypt');

function initializeDB() {
    console.log('Initializing database schema...');

    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT DEFAULT 'seeker',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER UNIQUE REFERENCES users(id),
            phone TEXT,
            location TEXT,
            experience_years INTEGER,
            education TEXT,
            skills TEXT,
            resume_text TEXT,
            resume_filename TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS resume_analyses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER REFERENCES users(id),
            score INTEGER,
            strengths TEXT,
            suggestions TEXT,
            top_skills TEXT,
            seniority_level TEXT,
            analyzed_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS jobs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            company TEXT NOT NULL,
            description TEXT,
            required_skills TEXT,
            experience_required INTEGER,
            location TEXT,
            job_type TEXT,
            posted_by INTEGER REFERENCES users(id),
            is_active BOOLEAN DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER REFERENCES users(id),
            job_id INTEGER REFERENCES jobs(id),
            match_score INTEGER,
            match_reason TEXT,
            status TEXT DEFAULT 'applied',
            applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS interviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            application_id INTEGER REFERENCES applications(id),
            user_id INTEGER REFERENCES users(id),
            job_id INTEGER REFERENCES jobs(id),
            questions TEXT,
            answers TEXT,
            status TEXT DEFAULT 'pending',
            started_at DATETIME,
            completed_at DATETIME
        );

        CREATE TABLE IF NOT EXISTS interview_reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            interview_id INTEGER REFERENCES interviews(id),
            user_id INTEGER REFERENCES users(id),
            job_id INTEGER REFERENCES jobs(id),
            technical_score INTEGER,
            communication_score INTEGER,
            confidence_score INTEGER,
            composite_score REAL,
            strengths TEXT,
            weaknesses TEXT,
            recommendation TEXT,
            summary TEXT,
            hr_decision TEXT,
            generated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `);

    // Check if seeded
    const hrUser = db.prepare('SELECT * FROM users WHERE email = ?').get('hr@recruitmind.com');
    if (hrUser) {
        console.log('Seed data already exists. Skipping...');
        return;
    }

    console.log('Seeding initial data...');

    // Seed Users
    const insertUser = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');
    const hrPassword = bcrypt.hashSync('hr123', 10);
    const seekerPassword = bcrypt.hashSync('seeker123', 10);

    insertUser.run('HR Manager 1', 'hr@recruitmind.com', hrPassword, 'hr');
    insertUser.run('HR Manager 2', 'hr2@recruitmind.com', hrPassword, 'hr');

    const seekerId1 = insertUser.run('Alice Developer', 'alice@example.com', seekerPassword, 'seeker').lastInsertRowid;
    const seekerId2 = insertUser.run('Bob Engineer', 'bob@example.com', seekerPassword, 'seeker').lastInsertRowid;
    const seekerId3 = insertUser.run('Carol Analyst', 'carol@example.com', seekerPassword, 'seeker').lastInsertRowid;

    // Seed Profiles
    const insertProfile = db.prepare('INSERT INTO profiles (user_id, phone, location, experience_years, education, skills, resume_text) VALUES (?, ?, ?, ?, ?, ?, ?)');

    insertProfile.run(seekerId1, '555-0101', 'New York, NY', 4,
        JSON.stringify([{ degree: 'B.S. Computer Science', institution: 'NYU', year: 2020 }]),
        JSON.stringify(["React", "Node.js", "Python"]),
        "Full stack developer with 4 years experience building web apps.");

    insertProfile.run(seekerId2, '555-0102', 'San Francisco, CA', 2,
        JSON.stringify([{ degree: 'B.S. Software Engineering', institution: 'SJSU', year: 2022 }]),
        JSON.stringify(["Java", "Spring Boot", "SQL"]),
        "Backend engineer focusing on scalable microservices.");

    insertProfile.run(seekerId3, '555-0103', 'Austin, TX', 6,
        JSON.stringify([{ degree: 'M.S. Data Science', institution: 'UT Austin', year: 2018 }]),
        JSON.stringify(["Python", "Pandas", "Machine Learning"]),
        "Data analyst with a strong background in predictive modeling.");

    // Seed Resume Analyses
    const insertResumeAnalysis = db.prepare('INSERT INTO resume_analyses (user_id, score, strengths, suggestions, top_skills, seniority_level) VALUES (?, ?, ?, ?, ?, ?)');
    insertResumeAnalysis.run(seekerId1, 85, JSON.stringify(["Full stack experience", "Modern JS ecosystem"]), JSON.stringify(["Add more cloud experience"]), JSON.stringify(["React", "Node.js"]), "Mid");
    insertResumeAnalysis.run(seekerId2, 75, JSON.stringify(["Strong OOP concepts", "Database design"]), JSON.stringify(["Expand into frontend tech"]), JSON.stringify(["Java", "SQL"]), "Junior");
    insertResumeAnalysis.run(seekerId3, 92, JSON.stringify(["Advanced modeling", "Data visualization"]), JSON.stringify(["Improve software engineering practices"]), JSON.stringify(["Python", "Machine Learning"]), "Senior");

    // Seed Jobs
    const insertJob = db.prepare('INSERT INTO jobs (title, company, description, required_skills, experience_required, location, job_type, posted_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    const jobTitles = [
        "Backend Dev", "Frontend Dev", "ML Engineer", "DevOps",
        "Data Analyst", "Mobile Dev", "QA Engineer", "Product Manager",
        "Cloud Architect", "Full Stack Dev"
    ];

    const jobIds = [];
    jobTitles.forEach((t, i) => {
        const id = insertJob.run(
            t,
            "TechCorp Inc.",
            `Looking for a skilled ${t} to join our growing team.`,
            JSON.stringify(["Skill 1", "Skill 2"]),
            (i % 5) + 2,
            "Remote",
            "full-time",
            1
        ).lastInsertRowid;
        jobIds.push(id);
    });

    // Seed Applications & Interviews & Reports
    const insertApplication = db.prepare('INSERT INTO applications (user_id, job_id, match_score, match_reason, status) VALUES (?, ?, ?, ?, ?)');
    const insertInterview = db.prepare('INSERT INTO interviews (application_id, user_id, job_id, questions, answers, status) VALUES (?, ?, ?, ?, ?, ?)');
    const insertReport = db.prepare('INSERT INTO interview_reports (interview_id, user_id, job_id, technical_score, communication_score, confidence_score, composite_score, strengths, weaknesses, recommendation, summary) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');

    const createSeedReport = (userId, jobId, scores) => {
        const appId = insertApplication.run(userId, jobId, 88, 'Strong skill overlap', 'evaluated').lastInsertRowid;
        const intId = insertInterview.run(appId, userId, jobId,
            JSON.stringify(["Q1", "Q2"]),
            JSON.stringify(["A1", "A2"]),
            'completed'
        ).lastInsertRowid;

        insertReport.run(intId, userId, jobId,
            scores.tech, scores.comm, scores.conf,
            scores.comp,
            JSON.stringify(["Good technical depth"]),
            JSON.stringify(["A bit nervous"]),
            scores.rec,
            `Candidate performed well overall.`
        );
    };

    createSeedReport(seekerId1, jobIds[0], { tech: 8, comm: 9, conf: 7, comp: 82.5, rec: 'Hire' });
    createSeedReport(seekerId2, jobIds[1], { tech: 9, comm: 8, conf: 9, comp: 88.0, rec: 'Strong Hire' });
    createSeedReport(seekerId3, jobIds[2], { tech: 6, comm: 7, conf: 6, comp: 65.0, rec: 'Maybe' });

    console.log('Database initialized successfully.');
}

if (require.main === module) {
    initializeDB();
}

module.exports = initializeDB;
