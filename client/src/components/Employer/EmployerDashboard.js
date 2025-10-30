// client/src/components/Employer/EmployerDashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API_URL = process.env.REACT_APP_API_BASE_URL + '/jobs/my-jobs';

const EmployerDashboard = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [jobToDelete, setJobToDelete] = useState(null); // State for confirmation modal
    const [message, setMessage] = useState(''); // Success/Error message

    useEffect(() => {
        const fetchMyJobs = async () => {
            try {
                const user = JSON.parse(localStorage.getItem('user'));
                if (!user || user.role !== 'employer') {
                    setError('Access Denied. You must be logged in as an employer.');
                    setLoading(false);
                    return;
                }

                const token = localStorage.getItem('token');
                // The backend API has been updated to filter by user token, so we use /jobs/my-jobs
                const res = await axios.get(API_URL, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                setJobs(res.data.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError(err.response?.data?.error || 'Failed to fetch your job postings.');
                setLoading(false);
            }
        };

        fetchMyJobs();
    }, []);

    // --- Delete Logic ---
    const handleDelete = async () => {
        if (!jobToDelete) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${process.env.REACT_APP_API_BASE_URL}/jobs/${jobToDelete._id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            
            // Update UI: remove the job from the list
            setJobs(jobs.filter(job => job._id !== jobToDelete._id));
            setMessage(`Job "${jobToDelete.title}" deleted successfully.`);
        } catch (err) {
            console.error('Delete job error:', err);
            setMessage(err.response?.data?.error || 'Failed to delete job.');
        } finally {
            setJobToDelete(null); // Close the confirmation modal
            setTimeout(() => setMessage(''), 5000);
        }
    };

    if (loading) return <div className="text-center py-20 text-gray-600">Loading your dashboard...</div>;
    if (error) return <div className="text-center py-20 text-red-500 font-semibold">Error: {error}</div>;

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-8 text-center">
                Employer Dashboard: My Postings
            </h1>
            
            {message && (
                <div className={`p-4 mb-6 rounded-lg text-center font-medium ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {message}
                </div>
            )}

            <div className="flex justify-center mb-10">
                <Link to="/post-job" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg shadow-lg transition duration-150 flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    <span>Post New Job</span>
                </Link>
            </div>

            {jobs.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-xl shadow-lg mt-10 border border-gray-200">
                    <p className="text-xl text-gray-600 mb-4">You have not posted any jobs yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {jobs.map((job) => (
                        <div 
                            key={job._id} 
                            className="bg-white p-6 rounded-xl shadow-xl border border-gray-200 hover:shadow-2xl transition duration-300"
                        >
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h2>
                            <p className="text-lg text-indigo-600 font-medium mb-4">{job.company} - {job.location}</p>
                            
                            <div className="flex justify-between items-center border-t pt-4">
                                <div className="flex flex-col">
                                    <p className="text-sm text-gray-500">Total Applicants:</p>
                                    <span className="text-2xl font-extrabold text-gray-800">{job.applicantsCount || 0}</span>
                                </div>
                                
                                <div className='flex space-x-3'>
                                    <Link 
                                        to={`/my-jobs/${job._id}/applicants`} 
                                        className="bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg shadow-md transition duration-150"
                                    >
                                        View Applicants
                                    </Link>
                                    <button 
                                        onClick={() => setJobToDelete(job)} // Open confirmation modal
                                        className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg shadow-md transition duration-150"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Confirmation Modal */}
            {jobToDelete && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex justify-center items-center z-50 p-4">
                    <div className="bg-white p-6 rounded-lg shadow-2xl max-w-sm w-full">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Confirm Deletion</h3>
                        <p className="text-gray-700 mb-6">Are you sure you want to delete the job: <strong>{jobToDelete.title}</strong>? This action is irreversible and will delete all associated applications.</p>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setJobToDelete(null)}
                                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                            >
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmployerDashboard;