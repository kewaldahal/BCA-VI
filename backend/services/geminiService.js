const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI;

function getClient() {
    if (!genAI) {
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key');
    }
    return genAI;
}

const MODEL_NAME = 'gemini-1.5-flash'; // Switching to flash since 1.5-pro returned 404 on this API version
async function generateJson(systemInstruction, userPrompt) {
    const client = getClient();
    const model = client.getGenerativeModel({
        model: MODEL_NAME,
        systemInstruction: systemInstruction,
        generationConfig: {
            responseMimeType: "application/json",
        }
    });

    try {
        const result = await model.generateContent(userPrompt);
        const responseText = result.response.text();
        return JSON.parse(responseText);
    } catch (error) {
        console.error("AI Error:", error);
        throw new Error('Failed to generate content via AI');
    }
}

async function analyzeResume(resumeText, skills, experienceYears) {
    const system = "You are a senior technical recruiter. Analyze resumes precisely. Return ONLY JSON.";
    const user = `Analyze this resume and profile. Return a JSON object matching this exact structure:
    {
      "score": number (0-100),
      "strengths": string[],
      "suggestions": string[],
      "topSkills": string[],
      "seniorityLevel": string
    }
    Resume: ${resumeText}
    Skills: ${skills}
    Experience: ${experienceYears} years`;

    return await generateJson(system, user);
}

async function matchJobs(skills, score, jobListStr) {
    const system = "You match candidates to jobs. Return ONLY a JSON array.";
    const user = `Match this candidate to the provided jobs. Return ONLY a JSON array of objects representing the matches:
    [{"jobId": number, "matchScore": number, "matchReason": string}]
    Candidate skills: ${skills}, Score: ${score}
    Jobs: ${jobListStr}`;

    return await generateJson(system, user);
}

async function generateQuestions(jobTitle, skills) {
    const system = "You generate interview questions. Return ONLY a JSON array of strings.";
    const user = `Generate exactly 5 interview questions for ${jobTitle}.
    Candidate skills: ${skills}.
    Mix: 2 technical, 1 behavioral, 1 situational, 1 culture-fit.
    Return ONLY a JSON array of 5 strings.
    Example: ["question 1", "question 2", "question 3", "question 4", "question 5"]`;

    const obj = await generateJson(system, user);
    // ensure it's an array or extract it if it's an object {"questions": [...]}
    if (Array.isArray(obj)) return obj;
    if (obj.questions && Array.isArray(obj.questions)) return obj.questions;
    return Object.values(obj);
}

async function evaluateInterview(jobTitle, qaPairs, experienceYears, skills) {
    const system = "You evaluate candidate interview answers exactly as requested. Return ONLY JSON.";
    const user = `You are a senior hiring manager. Evaluate these interview answers.
    Job: ${jobTitle}
    Questions and Answers: ${qaPairs}
    Candidate: ${experienceYears} years exp, skills: ${skills}
    Return ONLY valid JSON matching this exact structure:
    {
      "technicalScore": number (1-10),
      "communicationScore": number (1-10),
      "confidenceScore": number (1-10),
      "strengths": string[],
      "weaknesses": string[],
      "recommendation": "Strong Hire" | "Hire" | "Maybe" | "No Hire",
      "summary": string
    }`;

    return await generateJson(system, user);
}

module.exports = {
    analyzeResume,
    matchJobs,
    generateQuestions,
    evaluateInterview
};
