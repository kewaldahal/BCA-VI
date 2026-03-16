import { motion } from 'framer-motion';

const Waveform = ({ active, color = "#00C2FF", bars = 5 }) => {
    return (
        <div className="flex items-center gap-1 h-12">
            {Array.from({ length: bars }).map((_, i) => (
                <motion.div
                    key={i}
                    className="w-2 rounded-full"
                    style={{ backgroundColor: color }}
                    animate={active ? {
                        height: ["20%", "100%", "40%", "80%", "30%"],
                    } : {
                        height: "10%"
                    }}
                    transition={active ? {
                        repeat: Infinity,
                        duration: 1.2,
                        ease: "easeInOut",
                        times: [0, 0.2, 0.5, 0.8, 1],
                        delay: i * 0.15
                    } : {
                        duration: 0.3
                    }}
                />
            ))}
        </div>
    );
};

export default Waveform;
