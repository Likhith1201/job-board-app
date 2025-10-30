import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API_URL = process.env.REACT_APP_API_BASE_URL + '/applications/my-applications';

// Status styling map
const statusColors = {
    'Pending': 'bg-yellow-100 text-yellow-800',
    'Reviewed': 'bg-blue-100 text-blue-800',
    'Interviewing': 'bg-green-100 text-green-800',
    'Rejected': 'bg-red-100 text-red-800',
};

const MyApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const user = JSON.parse(localStorage.getItem('user'));
                if (!user || user.role !== 'jobseeker') {
                    setError('You must be logged in as a job seeker to view this page.');
                    setLoading(false);
                    return;
                }
                
                const token = localStorage.getItem('token');
                const res = await axios.get(API_URL, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                setApplications(res.data.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError(err.response?.data?.error || 'Failed to fetch applications. Are you logged in?');
                setLoading(false);
            }
        };

        fetchApplications();
    }, []);

    if (loading) return <div className="text-center py-20 text-gray-600">Loading your applications...</div>;
    if (error) return <div className="text-center py-20 text-red-500 font-semibold">Error: {error}</div>;

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-8 text-center">
                My Job Applications
            </h1>
            
            {applications.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-xl shadow-lg mt-10 border border-indigo-200">
                    <p className="text-xl text-gray-600 mb-4">You haven't applied for any jobs yet.</p>
                    <Link to="/" className="text-white bg-indigo-600 hover:bg-indigo-700 py-2 px-4 rounded-lg font-medium transition duration-150 shadow-md">
                        Browse Job Listings
                    </Link>
                </div>
            ) : (
                <div className="space-y-6">
                    {applications.map((app) => (
                        <div 
                            key={app._id} 
                            className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-indigo-500 hover:shadow-xl transition duration-300"
                        >
                            <h2 className="text-xl font-bold text-gray-900 mb-1">
                                <Link to={`/jobs/${app.jobId._id}`} className="text-indigo-600 hover:text-indigo-800 transition duration-150">
                                    {app.jobId.title}
                                </Link>
                            </h2>
                            <p className="text-md text-gray-700 mb-3">{app.jobId.company} - {app.jobId.location}</p>
                            
                            <div className="flex justify-between items-center border-t pt-3">
                                <p className="text-sm text-gray-500">
                                    Applied On: <span className="font-medium text-gray-600">{new Date(app.appliedAt).toLocaleDateString()}</span>
                                </p>
                                <span className={`px-3 py-1 text-sm font-semibold rounded-full ${statusColors[app.status] || 'bg-gray-200 text-gray-800'}`}>
                                    {app.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyApplications;