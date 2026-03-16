import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import api from '../../api/axios';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ScoreGauge from '../../components/UI/ScoreGauge';
import SkillChip from '../../components/UI/SkillChip';
import LoadingSkeleton from '../../components/UI/LoadingSkeleton';

const ResumeAnalysis = () => {
    const [result, setResult] = useState(null);
    const { loading, execute } = useApi(api.post);

    const handleAnalyze = async () => {
        try {
            const res = await execute('/resume/analyze', {});
            setResult(res.data);
            // Save analysis ID locally to use for job matching
            localStorage.setItem('resumeAnalysisId', res.data.id);
        } catch (e) {
            // handle error
        }
    };

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="max-w-5xl mx-auto py-8">
            <h1 className="text-3xl font-display font-bold text-text-primary mb-2">Resume Intelligence</h1>
            <p className="text-text-muted mb-8">Let the AI scan your profile and identify areas for improvement.</p>

            {!result && !loading && (
                <div className="glass-card p-12 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mb-6">
                        <span className="text-4xl">🧠</span>
                    </div>
                    <h2 className="text-2xl font-bold mb-4">Start AI Analysis</h2>
                    <p className="text-text-muted mb-8 max-w-md">Our AI acting as a senior technical recruiter will evaluate your resume text and skills to provide an honest score and actionable feedback.</p>
                    <button
                        onClick={handleAnalyze}
                        className="px-8 py-3 rounded-xl font-bold bg-accent text-surface hover:bg-[#00a3d6] transition-all shadow-[0_0_20px_rgba(0,194,255,0.3)] hover:shadow-[0_0_30px_rgba(0,194,255,0.5)]"
                    >
                        Analyze My Resume Now
                    </button>
                </div>
            )}

            {loading && (
                <div className="glass-card p-8">
                    <div className="flex flex-col items-center justify-center py-12 mb-8">
                        <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-accent animate-pulse">AI is reading your profile...</p>
                    </div>
                    <LoadingSkeleton count={1} type="text" />
                </div>
            )}

            {result && !loading && (
                <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Score Card */}
                        <motion.div variants={item} className="glass-card p-8 flex flex-col items-center justify-center col-span-1 border-accent/20">
                            <ScoreGauge score={result.score} label="Resume Score" />
                            <div className="mt-6 text-center">
                                <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent bg-accent/10 rounded-full border border-accent/20">
                                    {result.seniorityLevel} Level
                                </span>
                            </div>
                        </motion.div>

                        {/* Top Skills & Summary */}
                        <motion.div variants={item} className="glass-card p-6 col-span-1 md:col-span-2 flex flex-col justify-center">
                            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <span className="text-accent">★</span> AI Extracted Top Skills
                            </h3>
                            <div className="flex flex-wrap gap-2 mb-8">
                                {result.topSkills?.map(s => <SkillChip key={s} skill={s} type="accent" />)}
                            </div>

                            <hr className="border-border mb-6" />

                            <p className="text-text-muted leading-relaxed">
                                Your resume was evaluated based on industry standards. Below you'll find the core strengths that stand out to recruiters, and suggested areas you might want to clarify or improve before applying to senior roles.
                            </p>
                        </motion.div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Strengths */}
                        <motion.div variants={item} className="glass-card p-6 border-success/20">
                            <h3 className="text-xl font-bold mb-6 text-success flex items-center gap-2">
                                <span>↑</span> Key Strengths
                            </h3>
                            <ul className="space-y-3">
                                {result.strengths?.map((s, i) => (
                                    <li key={i} className="flex gap-3 text-text-primary">
                                        <span className="text-success flex-shrink-0">✓</span>
                                        <span>{s}</span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>

                        {/* Suggestions */}
                        <motion.div variants={item} className="glass-card p-6 border-[#FFB800]/20">
                            <h3 className="text-xl font-bold mb-6 text-[#FFB800] flex items-center gap-2">
                                <span>💡</span> Suggestions for Improvement
                            </h3>
                            <ul className="space-y-3">
                                {result.suggestions?.map((s, i) => (
                                    <li key={i} className="flex gap-3 text-text-primary">
                                        <span className="text-[#FFB800] flex-shrink-0">•</span>
                                        <span>{s}</span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    </div>

                    <motion.div variants={item} className="flex justify-end pt-4">
                        <Link
                            to="/seeker/jobs"
                            className="px-8 py-3 rounded-xl font-bold bg-accent text-surface hover:bg-[#00a3d6] transition-all"
                        >
                            Find Matching Jobs -&gt;
                        </Link>
                    </motion.div>
                </motion.div>
            )}
        </div>
    );
};

export default ResumeAnalysis;
