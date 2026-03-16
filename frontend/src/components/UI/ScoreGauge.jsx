import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const ScoreGauge = ({ score, label, color = "#00C2FF", size = 200 }) => {
    const [animatedScore, setAnimatedScore] = useState(0);

    useEffect(() => {
        let startTimestamp = null;
        const duration = 1500;
        const target = score || 0;

        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);

            // easeOutQuart
            const easeProgress = 1 - Math.pow(1 - progress, 4);
            setAnimatedScore(Math.floor(easeProgress * target));

            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };

        window.requestAnimationFrame(step);
    }, [score]);

    const data = [{ name: label, value: animatedScore }];

    return (
        <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
            <div className="absolute inset-0">
                <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                        cx="50%" cy="50%"
                        innerRadius="70%" outerRadius="90%"
                        barSize={12}
                        data={[{ name: 'bg', value: 100 }]}
                        startAngle={210} endAngle={-30}
                    >
                        <RadialBar background={false} dataKey="value" fill="#1E2D4A" cornerRadius={6} />
                    </RadialBarChart>
                </ResponsiveContainer>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="absolute inset-0"
            >
                <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                        cx="50%" cy="50%"
                        innerRadius="70%" outerRadius="90%"
                        barSize={12}
                        data={data}
                        startAngle={210} endAngle={210 - (animatedScore * 2.4)} // 240 degrees total
                    >
                        <RadialBar background={false} dataKey="value" fill={color} cornerRadius={6} />
                    </RadialBarChart>
                </ResponsiveContainer>
            </motion.div>

            <div className="text-center z-10 flex flex-col items-center">
                <span className="font-data text-4xl font-bold text-text-primary">{animatedScore}</span>
                {label && <span className="text-xs text-text-muted mt-1 uppercase tracking-wider font-semibold">{label}</span>}
            </div>
        </div>
    );
};

export default ScoreGauge;
