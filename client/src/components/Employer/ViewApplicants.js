import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

const ViewApplicants = () => {
    const { jobId } = useParams();
    const [job, setJob] = useState(null);
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [updateMessage, setUpdateMessage] = useState('');

    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if (!user || user.role !== 'employer') {
            setError('Unauthorized access. Only employers can view applicants.');
            setLoading(false);
            return;
        }

        const fetchJobAndApplicants = async () => {
            try {
                // 1. Fetch Job Details (to get title/company)
                const jobRes = await axios.get(`${API_BASE_URL}/jobs/${jobId}`);
                setJob(jobRes.data.data);

                // 2. Fetch Applicants
                const applicantsRes = await axios.get(`${API_BASE_URL}/applications/job/${jobId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setApplicants(applicantsRes.data.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError(err.response?.data?.error || 'Failed to fetch job or applicants.');
                setLoading(false);
            }
        };

        fetchJobAndApplicants();
    }, [jobId, token, user]);

    // Function to handle status update
    const handleStatusChange = async (applicationId, newStatus) => {
        setUpdateMessage(''); // Clear previous message
        try {
            await axios.put(`${API_BASE_URL}/applications/${applicationId}/status`, 
                { status: newStatus },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            
            // Optimistically update state
            setApplicants(applicants.map(app => 
                app._id === applicationId ? { ...app, status: newStatus } : app
            ));

            setUpdateMessage('Applicant status updated successfully!');
            setTimeout(() => setUpdateMessage(''), 3000);

        } catch (err) {
            console.error('Status update failed:', err);
            setUpdateMessage('Failed to update status.');
            setTimeout(() => setUpdateMessage(''), 3000);
        }
    };

    if (loading) return <div className="text-center py-20 text-gray-600">Loading job and applicant data...</div>;
    if (error) return <div className="text-center py-20 text-red-500 font-semibold">Error: {error}</div>;
    if (!job) return <div className="text-center py-20 text-gray-600">Job not found.</div>;

    const statusOptions = ['Pending', 'Reviewed', 'Interviewing', 'Rejected'];
    
    // Helper function for status background color
    const getStatusClass = (status) => {
        switch (status) {
            case 'Interviewing': return 'bg-green-100 text-green-800 border-green-400';
            case 'Rejected': return 'bg-red-100 text-red-800 border-red-400';
            case 'Reviewed': return 'bg-blue-100 text-blue-800 border-blue-400';
            default: return 'bg-yellow-100 text-yellow-800 border-yellow-400';
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Link to="/my-jobs" className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mb-4 flex items-center space-x-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Back to Postings</span>
            </Link>

            <h1 className="text-3xl font-extrabold text-gray-900 mt-4 mb-2">Applicants for: {job.title}</h1>
            <p className="text-lg text-gray-600 mb-8">{job.company} - {job.location}</p>
            
            {updateMessage && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg relative mb-6 text-center font-medium">
                    {updateMessage}
                </div>
            )}

            {applicants.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl shadow-lg mt-10 border border-gray-200">
                    <p className="text-xl text-gray-600">No applicants have applied for this job yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {applicants.map((app) => (
                        <div 
                            key={app._id} 
                            className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-indigo-500 hover:shadow-xl transition duration-300"
                        >
                            <h2 className="text-xl font-bold text-gray-900 mb-1">{app.jobSeekerId.name}</h2>
                            <p className="text-md text-indigo-600 mb-3">{app.jobSeekerId.email}</p>
                            
                            <div className="space-y-2 border-t pt-4 mt-4">
                                <p className="text-sm text-gray-600 flex items-center justify-between">
                                    <span className="font-semibold">Applied:</span>
                                    <span>{new Date(app.appliedAt).toLocaleDateString()}</span>
                                </p>
                                
                                <p className="text-sm text-gray-600 flex items-center justify-between">
                                    <span className="font-semibold">Resume:</span>
                                    <a href={app.resumeLink} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:text-green-800 font-medium transition duration-150">
                                        View Link
                                    </a>
                                </p>

                                <div className="pt-3">
                                    <label htmlFor={`status-${app._id}`} className="block text-sm font-semibold text-gray-700 mb-2">Update Status:</label>
                                    <select 
                                        id={`status-${app._id}`}
                                        value={app.status} 
                                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                                        className={`w-full px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 shadow-sm text-md font-medium ${getStatusClass(app.status)}`}
                                    >
                                        {statusOptions.map(status => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ViewApplicants;