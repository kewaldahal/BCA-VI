import { motion } from 'framer-motion';
import ScoreGauge from '../../components/UI/ScoreGauge';
import SkillChip from '../../components/UI/SkillChip';

const CandidateDetail = ({ candidate, onClose, onDecision }) => {
    if (!candidate) return null;

    return (
        <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full md:w-[600px] bg-surface border-l border-border shadow-2xl z-50 overflow-y-auto custom-scrollbar flex flex-col"
        >
            {/* Header */}
            <div className="sticky top-0 bg-surface/90 backdrop-blur-md border-b border-border p-6 flex justify-between items-start z-10">
                <div>
                    <h2 className="text-2xl font-bold font-display text-text-primary">{candidate.name}</h2>
                    <p className="text-text-muted">{candidate.email} • {candidate.experience_years} YOE</p>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 hover:bg-border/50 rounded-full transition-colors"
                >
                    ✕
                </button>
            </div>

            <div className="p-6 flex-1 space-y-8">
                {/* Applied details */}
                <div className="bg-background rounded-xl p-4 border border-border">
                    <p className="text-sm text-text-muted mb-1">Applied for Position:</p>
                    <p className="font-bold text-accent">{candidate.job_title}</p>
                </div>

                {/* Score Summary */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="glass-card p-4 flex flex-col items-center border border-accent/20">
                        <span className="text-sm font-bold text-accent mb-2">Resume Score</span>
                        <div className="text-4xl font-data font-bold text-text-primary">{candidate.resume_score || 'N/A'}</div>
                    </div>
                    <div className="glass-card p-4 flex flex-col items-center border border-success/20">
                        <span className="text-sm font-bold text-success mb-2">Interview Composite</span>
                        <div className="text-4xl font-data font-bold text-text-primary">{candidate.composite_score ? candidate.composite_score.toFixed(1) : 'Pending'}</div>
                    </div>
                </div>

                {/* Full evaluation logic */}
                {candidate.report ? (
                    <>
                        <div className="glass-card p-6">
                            <h3 className="font-bold font-display text-xl mb-4">Detailed Breakdown</h3>
                            <div className="flex justify-around mb-8">
                                <ScoreGauge score={candidate.report.technical_score * 10} label="Tech" size={100} />
                                <ScoreGauge score={candidate.report.communication_score * 10} label="Comm" size={100} color="#FFB800" />
                                <ScoreGauge score={candidate.report.confidence_score * 10} label="Conf" size={100} color="#6B7A99" />
                            </div>

                            <p className="text-text-muted leading-relaxed bg-background p-4 rounded-lg border border-border">
                                "{candidate.report.summary}"
                            </p>
                        </div>

                        <div>
                            <h4 className="font-bold text-success mb-3 flex items-center gap-2">
                                <span className="text-xs">✓</span> Discovered Strengths
                            </h4>
                            <div className="flex flex-wrap gap-2 mb-6">
                                {candidate.report.strengths?.map(s => <SkillChip key={s} skill={s} type="success" />)}
                            </div>

                            <h4 className="font-bold text-accent2 mb-3 flex items-center gap-2">
                                <span className="text-xs">!</span> Areas for Improvement
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {candidate.report.weaknesses?.map(s => <SkillChip key={s} skill={s} type="warning" />)}
                            </div>
                        </div>

                        {/* Interview Q/A */}
                        <div className="space-y-4">
                            <h3 className="font-bold font-display text-xl border-b border-border pb-2 opacity-80">Full Transcript</h3>
                            {candidate.report.questions?.map((q, idx) => (
                                <div key={idx} className="bg-background rounded-xl p-4 border border-border space-y-3">
                                    <div>
                                        <span className="text-xs font-bold text-accent uppercase mb-1 block">Question {idx + 1}</span>
                                        <p className="font-medium text-text-primary">{q}</p>
                                    </div>
                                    <div className="pl-4 border-l-2 border-border/50">
                                        <span className="text-xs font-bold text-success uppercase mb-1 block">Answer</span>
                                        <p className="text-text-muted text-sm italic">{candidate.report.answers?.[idx]}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="text-center py-12 text-text-muted">
                        No interview report available yet.
                    </div>
                )}
            </div>

            {/* Sticky Action Footer */}
            <div className="sticky bottom-0 bg-surface/95 backdrop-blur-md border-t border-border p-6 flex gap-4 z-10">
                <button
                    disabled={candidate.hr_decision === 'rejected'}
                    onClick={() => onDecision(candidate.user_id, 'rejected')}
                    className={`flex-1 py-3 rounded-xl font-bold transition-colors ${candidate.hr_decision === 'rejected' ? 'bg-danger/20 text-danger border border-danger/50' : 'bg-surface border border-danger text-danger hover:bg-danger/10'}`}
                >
                    {candidate.hr_decision === 'rejected' ? 'Rejected' : 'Reject'}
                </button>
                <button
                    disabled={candidate.hr_decision === 'accepted'}
                    onClick={() => onDecision(candidate.user_id, 'accepted')}
                    className={`flex-1 py-3 rounded-xl font-bold transition-colors ${candidate.hr_decision === 'accepted' ? 'bg-success/20 text-success border border-success/50' : 'bg-success text-surface hover:bg-success/80'}`}
                >
                    {candidate.hr_decision === 'accepted' ? 'Accepted ✓' : 'Accept Candidate'}
                </button>
            </div>
        </motion.div>
    );
};

export default CandidateDetail;
