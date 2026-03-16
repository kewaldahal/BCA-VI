import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useApi } from '../../hooks/useApi';
import { motion } from 'framer-motion';

const Leaderboard = () => {
    const [topCandidates, setTopCandidates] = useState([]);
    const { loading, execute } = useApi(api.get);

    useEffect(() => {
        const load = async () => {
            const res = await execute('/candidates');
            // get top 10
            setTopCandidates(res.data.slice(0, 10));
        };
        load();
    }, [execute]);

    if (loading) return <div className="p-8 text-center text-accent">Loading records...</div>;

    const [first, second, third, ...rest] = topCandidates;

    const PodiumStep = ({ candidate, rank, heightClass, bgGradient }) => {
        if (!candidate) return <div className={`w-32 ${heightClass} bg-surface/30 rounded-t-xl mx-2 flex-shrink-0`}></div>;

        return (
            <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: rank * 0.2, type: "spring" }}
                className={`w-32 md:w-40 flex flex-col items-center flex-shrink-0 mx-2 z-${40 - rank * 10}`}
            >
                <div className="mb-4 text-center">
                    <div className="w-16 h-16 bg-surface border-2 border-accent rounded-full mb-2 mx-auto flex items-center justify-center font-display font-bold text-xl relative">
                        <span className="absolute -top-3 -right-3 text-2xl">
                            {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
                        </span>
                        {candidate.name.charAt(0)}
                    </div>
                    <p className="font-bold text-text-primary truncate w-full px-2" title={candidate.name}>{candidate.name.split(' ')[0]}</p>
                    <p className="text-xs text-text-muted mt-1">{candidate.composite_score?.toFixed(1) || 'N/A'}</p>
                </div>
                <div className={`w-full ${heightClass} ${bgGradient} rounded-t-xl shadow-[0_-10px_30px_rgba(0,194,255,0.1)] relative flex justify-center pt-4 border-t border-x border-border`}>
                    <span className="text-4xl font-display font-bold text-background opacity-20">{rank}</span>
                </div>
            </motion.div>
        );
    };

    return (
        <div className="max-w-5xl mx-auto py-8">
            <h1 className="text-4xl font-display font-bold text-center text-text-primary mb-16 uppercase tracking-wider">Top Talent Leaderboard</h1>

            {/* Podium */}
            <div className="flex justify-center items-end h-80 border-b border-border pb-8 mb-16 relative">
                {/* 2nd Place */}
                <PodiumStep candidate={second} rank={2} heightClass="h-40" bgGradient="bg-gradient-to-t from-surface to-slate-200" />

                {/* 1st Place */}
                <PodiumStep candidate={first} rank={1} heightClass="h-56" bgGradient="bg-gradient-to-t from-surface to-[#FFD700]" />

                {/* 3rd Place */}
                <PodiumStep candidate={third} rank={3} heightClass="h-32" bgGradient="bg-gradient-to-t from-surface to-[#CD7F32]" />
            </div>

            {/* Rest of the list */}
            <div className="max-w-3xl mx-auto space-y-4">
                {rest.map((c, idx) => (
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + (idx * 0.1) }}
                        key={c.user_id}
                        className="glass-card p-4 flex items-center gap-6 hover:shadow-[0_0_15px_rgba(0,194,255,0.05)] transition-all"
                    >
                        <div className="w-8 text-center font-bold text-text-muted">#{idx + 4}</div>
                        <div className="flex-1">
                            <h3 className="font-bold text-text-primary">{c.name}</h3>
                            <p className="text-sm text-text-muted">{c.job_title}</p>
                        </div>
                        <div className="text-right">
                            <div className="font-data font-bold text-accent text-xl">{c.composite_score?.toFixed(1)}</div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default Leaderboard;
