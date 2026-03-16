import { motion } from 'framer-motion';

const LoadingSkeleton = ({ count = 1, type = "card" }) => {
    const skeletons = Array(count).fill(0);

    if (type === "text") {
        return (
            <div className="w-full space-y-3">
                {skeletons.map((_, i) => (
                    <motion.div
                        key={i}
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                        className={`h-4 bg-border/50 rounded-md ${i % 2 === 0 ? 'w-full' : 'w-4/5'}`}
                    />
                ))}
            </div>
        );
    }

    // Default card skeleton
    return (
        <div className="w-full grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {skeletons.map((_, i) => (
                <motion.div
                    key={i}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut", delay: i * 0.1 }}
                    className="glass-card p-6 h-48 flex flex-col gap-4"
                >
                    <div className="h-6 w-1/3 bg-border/50 rounded-md"></div>
                    <div className="space-y-2 mt-4">
                        <div className="h-4 w-full bg-border/50 rounded-md"></div>
                        <div className="h-4 w-4/5 bg-border/50 rounded-md"></div>
                    </div>
                </motion.div>
            ))}
        </div>
    );
};

export default LoadingSkeleton;
