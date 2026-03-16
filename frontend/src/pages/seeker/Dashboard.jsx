import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserCircle, FileSearch, Briefcase } from 'lucide-react';

const Dashboard = () => {
    const { user } = useAuth();

    return (
        <div className="max-w-4xl mx-auto py-8">
            <h1 className="text-3xl font-display font-bold text-text-primary mb-2">Welcome, {user?.name}</h1>
            <p className="text-text-muted mb-8">Ready to supercharge your job search with AI?</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Link to="/seeker/profile" className="glass-card p-6 rounded-2xl hover:border-accent/50 transition-all group cursor-pointer block">
                    <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <UserCircle className="text-accent" size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2">1. Profile Profile</h3>
                    <p className="text-text-muted text-sm">Add your details, experience, and paste your resume text.</p>
                </Link>

                <Link to="/seeker/analysis" className="glass-card p-6 rounded-2xl hover:border-success/50 transition-all group cursor-pointer block">
                    <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <FileSearch className="text-success" size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2">2. Resume Analysis</h3>
                    <p className="text-text-muted text-sm">Get AI-driven feedback, see your strengths and weaknesses.</p>
                </Link>

                <Link to="/seeker/jobs" className="glass-card p-6 rounded-2xl hover:border-[#FFB800]/50 transition-all group cursor-pointer block">
                    <div className="w-12 h-12 bg-[#FFB800]/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Briefcase className="text-[#FFB800]" size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2">3. Job Matches</h3>
                    <p className="text-text-muted text-sm">Find roles that match your profile and start your AI interview.</p>
                </Link>
            </div>

            <div className="mt-12 glass-card p-8 rounded-2xl border-l-4 border-l-accent">
                <h3 className="text-xl font-bold text-text-primary mb-2">How it works</h3>
                <ul className="text-text-muted space-y-2 list-inside list-disc">
                    <li>Complete your profile and let our AI analyze your resume.</li>
                    <li>Discover jobs where our AI ranks you as a strong match.</li>
                    <li>Take a live voice mock interview. The AI asks questions based on your skills and the specific job.</li>
                    <li>Wait for HR to review your final AI-generated composite score!</li>
                </ul>
            </div>
        </div>
    );
};

export default Dashboard;
