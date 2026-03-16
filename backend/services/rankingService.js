function calculateCompositeScore(resumeScore, technicalScore, communicationScore, confidenceScore) {
    // Composite rule: resume*0.4 + interview_avg*0.6
    // Interview scores are 1-10, resume is 0-100. Normalize interview scores to 100 (*10)

    const interviewAvg = ((technicalScore * 10) + (communicationScore * 10) + (confidenceScore * 10)) / 3;
    const compositeScore = (resumeScore * 0.4) + (interviewAvg * 0.6);

    return Number(compositeScore.toFixed(2));
}

module.exports = {
    calculateCompositeScore
};
