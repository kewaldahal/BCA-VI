import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('seeker'); // 'seeker' | 'hr'
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name || !email || !password) return toast.error('Please fill all fields');
        setLoading(true);
        try {
            const user = await register(name, email, password, role);
            toast.success('Account created successfully');
            if (user.role === 'hr') navigate('/hr/dashboard');
            else navigate('/seeker/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-background">
            {/* Left Graphic Panel */}
            <div className="hidden lg:flex w-1/2 bg-surface relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 bg-gradient-to-tr from-surface via-surface to-success/20 z-0"></div>

                {/* Floating animated elements */}
                <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                    className="absolute top-1/3 right-1/4 w-40 h-40 bg-accent/20 rounded-full blur-3xl"
                ></motion.div>
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
                    transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", delay: 2 }}
                    className="absolute bottom-1/3 left-1/4 w-56 h-56 bg-success/20 rounded-full blur-3xl"
                ></motion.div>

                <div className="relative z-10 max-w-lg">
                    <h1 className="text-5xl font-display font-bold text-text-primary mb-6 leading-tight">
                        Start Your <span className="bg-gradient-to-r from-success to-accent text-transparent bg-clip-text">Journey</span>.
                    </h1>
                    <p className="text-xl text-text-muted mb-8 leading-relaxed">
                        Create an account to participate in AI-driven mock interviews, get resume feedback, and match with the top roles.
                    </p>
                    <div className="flex gap-4">
                        <div className="glass-card p-4 rounded-xl flex items-center gap-3">
                            <span className="text-success text-2xl">✓</span>
                            <span className="font-medium">Free to Join</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Form Panel */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 overflow-y-auto">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full max-w-md my-8"
                >
                    <div className="mb-8 text-center lg:text-left">
                        <span className="text-3xl font-display font-bold text-accent lg:hidden mb-6 block">RecruitMind AI</span>
                        <h2 className="text-3xl font-display font-bold text-text-primary mb-2">Create Account</h2>
                        <p className="text-text-muted">Join the platform to upgrade your hiring process</p>
                    </div>

                    {/* Role Switcher */}
                    <div className="flex bg-surface border border-border p-1 rounded-xl mb-8">
                        <button
                            type="button"
                            onClick={() => setRole('seeker')}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${role === 'seeker' ? 'bg-accent text-surface shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
                        >
                            Job Seeker
                        </button>
                        <button
                            type="button"
                            onClick={() => setRole('hr')}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${role === 'hr' ? 'bg-accent text-surface shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
                        >
                            HR / Recruiter
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">Full Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                                placeholder="John Doe"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                                placeholder="you@example.com"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1.5">Password</label>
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
                            className={`w-full py-3 px-4 rounded-xl font-bold bg-accent text-surface transition-all hover:bg-[#00a3d6] flex justify-center items-center mt-4 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {loading ? <span className="animate-spin w-5 h-5 border-2 border-surface border-t-transparent rounded-full"></span> : 'Sign Up ->'}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-text-muted">
                        Already have an account? <Link to="/login" className="text-accent hover:underline font-medium">Sign in</Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Register;
