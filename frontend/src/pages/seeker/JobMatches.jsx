import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import api from '../../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import LoadingSkeleton from '../../components/UI/LoadingSkeleton';

const JobMatches = () => {
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [countdown, setCountdown] = useState(5);
    const { loading, execute } = useApi(api.post);
    const [isApplying, setIsApplying] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMatches = async () => {
            const resumeAnalysisId = localStorage.getItem('resumeAnalysisId');
            if (!resumeAnalysisId) {
                toast.error("Please complete resume analysis first");
                navigate('/seeker/analysis');
                return;
            }
            try {
                const res = await api.post('/jobs/match', { resumeAnalysisId });
                setJobs(res.data);
            } catch (err) {
                toast.error("Failed to load matching jobs");
            }
        };
        fetchMatches();
    }, [navigate]);

    useEffect(() => {
        let timer;
        if (selectedJob && countdown > 0 && isApplying) {
            timer = setTimeout(() => setCountdown(c => c - 1), 1000);
        } else if (countdown === 0 && isApplying) {
            startApplicationMatch(selectedJob.id);
        }
        return () => clearTimeout(timer);
    }, [selectedJob, countdown, isApplying]);

    const startApplicationMatch = async (jobId) => {
        try {
            const res = await api.post('/applications', { jobId });
            toast.success("Application created, entering interview room...");
            navigate(`/seeker/interview/${res.data.interviewId}`);
        } catch (err) {
            toast.error("Failed to start standard application");
            setIsApplying(false);
            setSelectedJob(null);
            setCountdown(5);
        }
    };

    const handleApplyClick = (job) => {
        setSelectedJob(job);
        setIsApplying(true);
        setCountdown(5);
    };

    const cancelApply = () => {
        setIsApplying(false);
        setSelectedJob(null);
        setCountdown(5);
    };

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-success bg-success/10 border-success/30';
        if (score >= 60) return 'text-accent bg-accent/10 border-accent/30';
        return 'text-text-muted bg-surface border-border';
    };

    return (
        <div className="max-w-6xl mx-auto py-8">
            <h1 className="text-3xl font-display font-bold text-text-primary mb-2">AI Job Matches</h1>
            <p className="text-text-muted mb-8">Jobs ranked actively against your resume analysis.</p>

            {jobs.length === 0 && <LoadingSkeleton count={6} />}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {jobs.map((job, idx) => (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        key={job.id}
                        className="glass-card p-6 flex flex-col justify-between group hover:border-accent/50 transition-colors"
                    >
                        <div>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-text-primary">{job.title}</h3>
                                    <p className="text-text-muted text-sm">{job.company} • {job.location}</p>
                                </div>
                                <div className={`px-2 py-1 rounded border font-bold text-sm ${getScoreColor(job.matchScore)}`} title={job.matchReason}>
                                    {job.matchScore}% Match
                                </div>
                            </div>

                            <p className="text-text-primary/80 text-sm mb-4 line-clamp-2">
                                {job.description}
                            </p>

                            <div className="flex flex-wrap gap-2 mb-6">
                                {job.required_skills?.slice(0, 3).map(s => (
                                    <span key={s} className="text-xs px-2 py-1 border border-border rounded text-text-muted">{s}</span>
                                ))}
                                {(job.required_skills?.length || 0) > 3 && (
                                    <span className="text-xs px-2 py-1 border border-border rounded text-text-muted">+{job.required_skills.length - 3}</span>
                                )}
                            </div>
                        </div>

                        <button
                            onClick={() => handleApplyClick(job)}
                            className="w-full py-2.5 rounded-lg border border-accent/50 text-accent font-medium hover:bg-accent hover:text-surface transition-all group-hover:shadow-[0_0_15px_rgba(0,194,255,0.2)]"
                        >
                            Apply & Start AI Interview
                        </button>
                    </motion.div>
                ))}
            </div>

            {/* Application Modal */}
            <AnimatePresence>
                {selectedJob && isApplying && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="glass-card max-w-md w-full p-8 text-center border-accent/50 shadow-[0_0_40px_rgba(0,194,255,0.15)]"
                        >
                            <h2 className="text-2xl font-bold mb-2">Preparing Interview</h2>
                            <p className="text-text-muted mb-8">You are about to start a live voice interview for <strong className="text-text-primary">{selectedJob.title}</strong> at {selectedJob.company}.</p>

                            <div className="relative w-32 h-32 mx-auto mb-8 flex items-center justify-center">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: countdown, ease: "linear" }}
                                    className="absolute inset-0 border-4 border-dashed border-accent/30 rounded-full"
                                />
                                <span className="text-6xl font-display font-bold text-accent">{countdown}</span>
                            </div>

                            <p className="text-sm text-text-muted mb-8">Ensure your microphone is on and volume is up.</p>

                            <button onClick={cancelApply} className="text-text-muted hover:text-white transition-colors underline">
                                Cancel
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default JobMatches;
