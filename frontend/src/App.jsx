import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';

// Auth
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Seeker
import Dashboard from './pages/seeker/Dashboard';
import ProfileSetup from './pages/seeker/ProfileSetup';
import ResumeAnalysis from './pages/seeker/ResumeAnalysis';
import JobMatches from './pages/seeker/JobMatches';
import Interview from './pages/seeker/Interview';
import MyResults from './pages/seeker/MyResults';

// HR
import HRDashboard from './pages/hr/HRDashboard';
import JobManagement from './pages/hr/JobManagement';
import Leaderboard from './pages/hr/Leaderboard';

// Layout
import PageWrapper from './components/Layout/PageWrapper';
import Navbar from './components/Layout/Navbar';
import Sidebar from './components/Layout/Sidebar';

const PrivateRoute = ({ children, role }) => {
    const { user, loading } = useAuth();

    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (role && user.role !== role) {
        return <Navigate to={user.role === 'hr' ? '/hr/dashboard' : '/seeker/dashboard'} />;
    }

    return children;
};

const LayoutContainer = ({ children }) => {
    return (
        <div className="flex h-screen overflow-hidden bg-background">
            <Sidebar />
            <div className="flex flex-col flex-1 w-full relative">
                <Navbar />
                <main className="w-full h-full overflow-y-auto p-4 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

function AppRoutes() {
    const { user } = useAuth();

    return (
        <Routes>
            <Route path="/" element={<Navigate to={user ? (user.role === 'hr' ? '/hr/dashboard' : '/seeker/dashboard') : '/login'} />} />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Seeker Routes */}
            <Route path="/seeker/*" element={
                <PrivateRoute role="seeker">
                    <LayoutContainer>
                        <Routes>
                            <Route path="dashboard" element={<PageWrapper><Dashboard /></PageWrapper>} />
                            <Route path="profile" element={<PageWrapper><ProfileSetup /></PageWrapper>} />
                            <Route path="analysis" element={<PageWrapper><ResumeAnalysis /></PageWrapper>} />
                            <Route path="jobs" element={<PageWrapper><JobMatches /></PageWrapper>} />
                            <Route path="interview/:interviewId" element={<PageWrapper><Interview /></PageWrapper>} />
                            <Route path="results/:userId" element={<PageWrapper><MyResults /></PageWrapper>} />
                        </Routes>
                    </LayoutContainer>
                </PrivateRoute>
            } />

            {/* HR Routes */}
            <Route path="/hr/*" element={
                <PrivateRoute role="hr">
                    <LayoutContainer>
                        <Routes>
                            <Route path="dashboard" element={<PageWrapper><HRDashboard /></PageWrapper>} />
                            <Route path="jobs" element={<PageWrapper><JobManagement /></PageWrapper>} />
                            <Route path="leaderboard" element={<PageWrapper><Leaderboard /></PageWrapper>} />
                        </Routes>
                    </LayoutContainer>
                </PrivateRoute>
            } />
        </Routes>
    );
}

function App() {
    return (
        <AuthProvider>
            <AppProvider>
                <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <AppRoutes />
                </Router>
            </AppProvider>
        </AuthProvider>
    );
}

export default App;
