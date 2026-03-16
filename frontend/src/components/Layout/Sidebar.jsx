import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, UserCircle, Briefcase, FileSearch, Mic, Trophy, Users } from 'lucide-react';

const Sidebar = () => {
    const { user } = useAuth();

    const seekerLinks = [
        { name: 'Dashboard', path: '/seeker/dashboard', icon: LayoutDashboard },
        { name: 'Profile Setup', path: '/seeker/profile', icon: UserCircle },
        { name: 'Resume Analysis', path: '/seeker/analysis', icon: FileSearch },
        { name: 'Job Matches', path: '/seeker/jobs', icon: Briefcase },
    ];

    const hrLinks = [
        { name: 'Dashboard', path: '/hr/dashboard', icon: LayoutDashboard },
        { name: 'Candidates', path: '/hr/dashboard', icon: Users },
        { name: 'Leaderboard', path: '/hr/leaderboard', icon: Trophy },
        { name: 'Jobs', path: '/hr/jobs', icon: Briefcase },
    ];

    const links = user?.role === 'hr' ? hrLinks : seekerLinks;

    return (
        <aside className="w-64 border-r border-border bg-surface flex-shrink-0 hidden md:flex flex-col h-full">
            <div className="h-16 flex items-center px-6 border-b border-border">
                <span className="text-2xl font-display font-bold bg-gradient-to-r from-accent to-success text-transparent bg-clip-text">
                    RecruitMind AI
                </span>
            </div>

            <nav className="flex-1 p-4 flex flex-col gap-2 relative z-10">
                {links.map((link) => (
                    <NavLink
                        key={link.name}
                        to={link.path}
                        className={({ isActive }) => `
                            flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all
                            ${isActive
                                ? 'bg-accent/10 text-accent border border-accent/20 shadow-[0_0_15px_rgba(0,194,255,0.1)]'
                                : 'text-text-muted hover:text-text-primary hover:bg-border/30'}
                        `}
                    >
                        <link.icon size={20} />
                        {link.name}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
};

export default Sidebar;
