import { motion } from 'framer-motion';

const QuestionCard = ({ currentQuestion, totalQuestions, questionText }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            key={questionText} // Re-animate on question change
            className="w-full glass-card p-6 md:p-8 text-center"
        >
            <div className="flex items-center justify-center gap-2 mb-4">
                {Array.from({ length: totalQuestions }).map((_, idx) => (
                    <div
                        key={idx}
                        className={`w-3 h-3 rounded-full transition-colors duration-300 ${idx === currentQuestion - 1
                                ? 'bg-accent shadow-[0_0_10px_rgba(0,194,255,0.8)]'
                                : idx < currentQuestion - 1
                                    ? 'bg-success'
                                    : 'bg-border'
                            }`}
                    />
                ))}
            </div>
            <h4 className="text-text-muted text-sm uppercase tracking-widest font-bold mb-4">
                Question {currentQuestion} of {totalQuestions}
            </h4>
            <h2 className="text-2xl md:text-3xl font-display font-medium text-text-primary leading-relaxed">
                "{questionText}"
            </h2>
        </motion.div>
    );
};

export default QuestionCard;
