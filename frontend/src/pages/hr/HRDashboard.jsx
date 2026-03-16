import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useApi } from '../../hooks/useApi';
import { AnimatePresence } from 'framer-motion';
import StatusBadge from '../../components/UI/StatusBadge';
import LoadingSkeleton from '../../components/UI/LoadingSkeleton';
import CandidateDetail from './CandidateDetail';
import toast from 'react-hot-toast';

const HRDashboard = () => {
    const [candidates, setCandidates] = useState([]);
    const [selectedCandidateId, setSelectedCandidateId] = useState(null);
    const [fullCandidateData, setFullCandidateData] = useState(null);

    const { loading, execute: fetchCandidates } = useApi(api.get);

    useEffect(() => {
        loadRecruits();
    }, []);

    const loadRecruits = async () => {
        try {
            const res = await fetchCandidates('/candidates');
            setCandidates(res.data);
        } catch (e) {
            // handled
        }
    };

    const handleViewReport = async (candidate) => {
        setSelectedCandidateId(candidate.user_id);
        try {
            // fetch detailed report
            const res = await api.get(`/candidates/${candidate.user_id}/report`);
            setFullCandidateData({ ...candidate, report: res.data });
        } catch (e) {
            toast.error("Could not load full report details");
            setFullCandidateData({ ...candidate, report: null });
        }
    };

    const closeReport = () => {
        setSelectedCandidateId(null);
        setFullCandidateData(null);
    };

    const handleDecision = async (userId, decision) => {
        try {
            await api.patch(`/candidates/${userId}/decision`, { decision });
            toast.success(`Candidate marked as ${decision}`);

            // Update local state
            setCandidates(prev => prev.map(c => c.user_id === userId ? { ...c, hr_decision: decision } : c));
            if (fullCandidateData && fullCandidateData.user_id === userId) {
                setFullCandidateData({ ...fullCandidateData, hr_decision: decision });
            }
        } catch (e) {
            toast.error("Failed to update decision");
        }
    };

    const stats = {
        total: candidates.length,
        interviewsDone: candidates.filter(c => c.status === 'evaluated' || c.status === 'accepted' || c.status === 'rejected').length,
        strongHires: candidates.filter(c => c.recommendation === 'Strong Hire').length,
        pending: candidates.filter(c => !c.hr_decision).length
    };

    return (
        <div className="max-w-7xl mx-auto py-8">
            <h1 className="text-3xl font-display font-bold text-text-primary mb-8">HR Intelligence Hub</h1>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="glass-card p-6 border-l-4 border-l-accent">
                    <p className="text-text-muted text-sm uppercase font-bold tracking-wider mb-2">Total Applicants</p>
                    <div className="text-4xl font-data font-bold">{stats.total}</div>
                </div>
                <div className="glass-card p-6 border-l-4 border-l-[#FFB800]">
                    <p className="text-text-muted text-sm uppercase font-bold tracking-wider mb-2">Interviews Done</p>
                    <div className="text-4xl font-data font-bold">{stats.interviewsDone}</div>
                </div>
                <div className="glass-card p-6 border-l-4 border-l-success">
                    <p className="text-text-muted text-sm uppercase font-bold tracking-wider mb-2">Strong Hires</p>
                    <div className="text-4xl font-data font-bold text-success">{stats.strongHires}</div>
                </div>
                <div className="glass-card p-6 border-l-4 border-l-danger">
                    <p className="text-text-muted text-sm uppercase font-bold tracking-wider mb-2">Pending Review</p>
                    <div className="text-4xl font-data font-bold">{stats.pending}</div>
                </div>
            </div>

            {/* Candidates Table */}
            <div className="glass-card overflow-hidden">
                <div className="p-6 border-b border-border">
                    <h2 className="text-xl font-bold">Candidate Pipeline</h2>
                </div>
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="p-6"><LoadingSkeleton count={3} /></div>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-border bg-background/50 text-sm text-text-muted">
                                    <th className="p-4 font-medium uppercase tracking-wider">Rank</th>
                                    <th className="p-4 font-medium uppercase tracking-wider">Name</th>
                                    <th className="p-4 font-medium uppercase tracking-wider">Role</th>
                                    <th className="p-4 font-medium uppercase tracking-wider text-center">Score</th>
                                    <th className="p-4 font-medium uppercase tracking-wider text-center">AI Rec</th>
                                    <th className="p-4 font-medium uppercase tracking-wider text-center">HR Decision</th>
                                    <th className="p-4 font-medium uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {candidates.map((cand, idx) => (
                                    <tr key={cand.user_id} className="border-b border-border/50 hover:bg-surface/50 transition-colors">
                                        <td className="p-4 text-center">
                                            {idx === 0 && <span className="text-2xl" title="Rank 1">🥇</span>}
                                            {idx === 1 && <span className="text-2xl" title="Rank 2">🥈</span>}
                                            {idx === 2 && <span className="text-2xl" title="Rank 3">🥉</span>}
                                            {idx > 2 && <span className="text-text-muted font-bold ml-1">{idx + 1}</span>}
                                        </td>
                                        <td className="p-4 font-bold text-text-primary">{cand.name}</td>
                                        <td className="p-4 text-sm text-text-muted">{cand.job_title}</td>
                                        <td className="p-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <div className="w-16 h-2 bg-border relative rounded-full overflow-hidden">
                                                    <div
                                                        className="absolute top-0 left-0 h-full bg-accent"
                                                        style={{ width: `${Math.min(cand.composite_score || 0, 100)}%` }}
                                                    />
                                                </div>
                                                <span className="font-data font-bold">{cand.composite_score?.toFixed(1) || '--'}</span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            {cand.recommendation ? <StatusBadge status={cand.recommendation} /> : <span className="text-text-muted">-</span>}
                                        </td>
                                        <td className="p-4 text-center">
                                            {cand.hr_decision ? <StatusBadge status={cand.hr_decision} /> : <span className="text-text-muted">Pending</span>}
                                        </td>
                                        <td className="p-4 text-right">
                                            <button
                                                onClick={() => handleViewReport(cand)}
                                                className="px-4 py-2 border border-border rounded-lg text-sm hover:border-accent hover:text-accent transition-colors"
                                            >
                                                View Report
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {candidates.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="p-8 text-center text-text-muted">
                                            No candidates have applied yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Slide-in Drawer */}
            <AnimatePresence>
                {selectedCandidateId && fullCandidateData && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={closeReport}
                            className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40"
                        />
                        <CandidateDetail
                            candidate={fullCandidateData}
                            onClose={closeReport}
                            onDecision={handleDecision}
                        />
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default HRDashboard;
