// client/src/components/Jobs/PostJob.js
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = process.env.REACT_APP_API_BASE_URL + '/jobs';

const PostJob = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '', company: '', location: '', description: '', salary: '', jobType: 'Full-Time'
    });
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null); // <-- NEW STATE
    const [loading, setLoading] = useState(false);
    
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!user || user.role !== 'employer') {
        return (
            <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-2xl text-center mt-10">
                <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
                <p className="text-gray-600">You must be logged in as an employer to post a job.</p>
            </div>
        );
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        try {
            const token = localStorage.getItem('token');
            await axios.post(API_URL, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            
            // Success feedback and redirect
            setSuccessMessage('Job posted successfully! Redirecting...');
            setFormData({ title: '', company: '', location: '', description: '', salary: '', jobType: 'Full-Time' }); // Clear form
            setTimeout(() => navigate('/my-jobs'), 1500); // Redirect after short delay

        } catch (err) {
            console.error('Job post error:', err);
            setError(err.response?.data?.error || 'Failed to post job. Please check all fields.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center py-10 px-4">
            <div className="w-full max-w-2xl bg-white p-8 rounded-xl shadow-2xl">
                <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-6">
                    Post a New Job Opening
                </h2>
                
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}
                
                {successMessage && (
                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
                        <span className="block sm:inline">{successMessage}</span>
                    </div>
                )}


                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Title and Company in one row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                            <input type="text" id="title" name="title" required value={formData.title} onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                                placeholder="Software Engineer, Marketing Manager, etc."
                            />
                        </div>
                        <div>
                            <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                            <input type="text" id="company" name="company" required value={formData.company} onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                                placeholder="Acme Corp"
                            />
                        </div>
                    </div>

                    {/* Location, Job Type, and Salary in one row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                            <input type="text" id="location" name="location" required value={formData.location} onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                                placeholder="San Francisco, Remote, etc."
                            />
                        </div>
                        <div>
                            <label htmlFor="jobType" className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
                            <select id="jobType" name="jobType" required value={formData.jobType} onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm"
                            >
                                <option value="Full-Time">Full-Time</option>
                                <option value="Part-Time">Part-Time</option>
                                <option value="Contract">Contract</option>
                                <option value="Internship">Internship</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="salary" className="block text-sm font-medium text-gray-700 mb-1">Annual Salary (USD)</label>
                            <input type="number" id="salary" name="salary" value={formData.salary} onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                                placeholder="75000"
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Job Description</label>
                        <textarea id="description" name="description" rows="6" required value={formData.description} onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                            placeholder="Provide a detailed description of the role, responsibilities, and requirements."
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 disabled:opacity-50"
                    >
                        {loading ? 'Submitting...' : 'Post Job Now'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default PostJob;