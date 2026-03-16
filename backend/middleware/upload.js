const multer = require('multer');

// Store files in memory so we can extract text directly via pdf-parse or just use the plaintext
// In a full production app you'd save to disk or S3, but memory is fine for immediate AI processing of small resumes
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

module.exports = upload;
