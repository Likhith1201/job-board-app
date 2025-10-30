import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';

// Job Components
import JobListings from './components/Jobs/JobListings';
import PostJob from './components/Jobs/PostJob';
import JobDetail from './components/Jobs/JobDetail';

// Job Seeker Components
import MyApplications from './components/JobSeeker/MyApplications';

// Employer Components
import EmployerDashboard from './components/Employer/EmployerDashboard';
import ViewApplicants from './components/Employer/ViewApplicants';

// Basic Navigation Component
const Navbar = () => {
    const user = localStorage.getItem('user');
    const isLoggedIn = !!user;
    const userRole = isLoggedIn ? JSON.parse(user).role : null;
    const userName = isLoggedIn ? JSON.parse(user).name.split(' ')[0] : 'Guest';

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/'; // Force reload to clear state and redirect to home
    };

    return (
        <nav className="bg-gray-800 text-white shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="text-2xl font-bold tracking-wider text-indigo-400 hover:text-indigo-300 transition duration-150">
                            JobBoard
                        </Link>
                        <div className="hidden md:block ml-10 flex items-baseline space-x-4">
                            <Link to="/" className="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition duration-150">
                                Browse Jobs
                            </Link>
                            {userRole === 'employer' && (
                                <Link to="/post-job" className="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition duration-150">
                                    Post Job
                                </Link>
                            )}
                            {userRole === 'employer' && (
                                <Link to="/my-jobs" className="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition duration-150">
                                    My Postings
                                </Link>
                            )}
                            {userRole === 'jobseeker' && (
                                <Link to="/my-applications" className="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition duration-150">
                                    My Applications
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center">
                        {isLoggedIn ? (
                            <div className="flex items-center space-x-4">
                                <span className="text-gray-300 text-sm">Welcome, {userName}!</span>
                                <button
                                    onClick={handleLogout}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded-md text-sm font-medium transition duration-150"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="space-x-4">
                                <Link to="/login" className="text-gray-300 hover:text-white text-sm font-medium transition duration-150">
                                    Login
                                </Link>
                                <Link to="/register" className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded-md text-sm font-medium transition duration-150">
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

const App = () => {
    return (
        <Router>
            <div className="min-h-screen bg-gray-100 font-sans antialiased">
                <Navbar />
                <main className="py-6">
                    <Routes>
                        <Route path="/" element={<JobListings />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/jobs/:id" element={<JobDetail />} />

                        {/* Protected Routes for Employer */}
                        <Route path="/post-job" element={<PostJob />} />
                        <Route path="/my-jobs" element={<EmployerDashboard />} />
                        <Route path="/my-jobs/:jobId/applicants" element={<ViewApplicants />} />

                        {/* Protected Routes for Job Seeker */}
                        <Route path="/my-applications" element={<MyApplications />} />
                        
                        {/* 404/Fallback Route */}
                        <Route path="*" element={<div className="text-center mt-20 text-xl font-semibold">404 - Page Not Found</div>} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
};

export default App;