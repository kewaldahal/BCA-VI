import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) return toast.error('Please fill all fields');
        setLoading(true);
        try {
            const user = await login(email, password);
            toast.success('Logged in successfully');
            if (user.role === 'hr') navigate('/hr/dashboard');
            else navigate('/seeker/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-background">
            {/* Left Graphic Panel */}
            <div className="hidden lg:flex w-1/2 bg-surface relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 bg-gradient-to-br from-surface via-surface to-accent/20 z-0"></div>

                {/* Floating animated elements */}
                <motion.div
                    animate={{ y: [0, -20, 0], opacity: [0.5, 0.8, 0.5] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="absolute top-1/4 left-1/4 w-32 h-32 bg-accent/10 rounded-full blur-3xl"
                ></motion.div>
                <motion.div
                    animate={{ y: [0, 30, 0], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 1 }}
                    className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-success/10 rounded-full blur-3xl"
                ></motion.div>

                <div className="relative z-10 max-w-lg">
                    <h1 className="text-5xl font-display font-bold text-text-primary mb-6 leading-tight">
                        Powering the Future of <span className="bg-gradient-to-r from-accent to-success text-transparent bg-clip-text">Hiring</span>.
                    </h1>
                    <p className="text-xl text-text-muted mb-8 leading-relaxed">
                        Join RecruitMind AI to experience intelligent resume analysis and unbiased voice interviews.
                    </p>
                    <div className="flex gap-4">
                        <div className="glass-card p-4 rounded-xl flex items-center gap-3">
                            <span className="text-accent text-2xl">⚡</span>
                            <span className="font-medium">AI Matching</span>
                        </div>
                        <div className="glass-card p-4 rounded-xl flex items-center gap-3">
                            <span className="text-success text-2xl">🎙️</span>
                            <span className="font-medium">Voice Interviews</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Form Panel */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full max-w-md"
                >
                    <div className="mb-10 text-center lg:text-left">
                        <span className="text-3xl font-display font-bold text-accent lg:hidden mb-6 block">RecruitMind AI</span>
                        <h2 className="text-3xl font-display font-bold text-text-primary mb-2">Welcome Back</h2>
                        <p className="text-text-muted">Enter your details to access your portal</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-2">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                                placeholder="you@example.com"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-2">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className={`w-full py-3 px-4 rounded-xl font-bold bg-accent text-surface transition-all hover:bg-[#00a3d6] flex justify-center items-center ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {loading ? <span className="animate-spin w-5 h-5 border-2 border-surface border-t-transparent rounded-full"></span> : 'Sign In ->'}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-text-muted">
                        Don't have an account? <Link to="/register" className="text-accent hover:underline font-medium">Create one now</Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
