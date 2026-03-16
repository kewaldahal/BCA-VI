import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="h-16 border-b border-border bg-surface/50 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-40">
            <div className="flex items-center gap-4">
                <span className="text-xl font-display font-bold text-accent md:hidden">RecruitMind AI</span>
            </div>

            <div className="flex items-center gap-4">
                {user && (
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-text-primary bg-border/30 px-3 py-1.5 rounded-full border border-border/50">
                            <User size={16} className="text-accent" />
                            <span className="text-sm font-medium">{user.name}</span>
                            <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full ml-2 uppercase">
                                {user.role}
                            </span>
                        </div>
                        <button
                            onClick={logout}
                            className="p-2 text-text-muted hover:text-danger hover:bg-danger/10 rounded-full transition-colors"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
