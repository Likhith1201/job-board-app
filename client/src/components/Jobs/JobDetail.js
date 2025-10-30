import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import ApplyForm from './ApplyForm';

const API_URL = process.env.REACT_APP_API_BASE_URL + '/jobs';

const JobDetail = () => {
    const { id } = useParams();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isApplied, setIsApplied] = useState(false);
    
    // Get user info from localStorage
    const user = JSON.parse(localStorage.getItem('user'));
    const isLoggedIn = !!user;

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const res = await axios.get(`${API_URL}/${id}`);
                setJob(res.data.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError('Failed to fetch job details.');
                setLoading(false);
            }
        };

        fetchJob();
    }, [id]);

    if (loading) return <div className="text-center py-20 text-gray-600">Loading job details...</div>;
    if (error) return <div className="text-center py-20 text-red-500 font-semibold">Error: {error}</div>;
    if (!job) return <div className="text-center py-20 text-gray-600">Job not found.</div>;

    const handleApplicationSuccess = () => {
        setIsApplied(true);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* --- Job Description Column (2/3) --- */}
                <div className="lg:col-span-2 bg-white p-8 rounded-xl shadow-lg border border-gray-200">
                    <div className="flex justify-between items-start border-b pb-4 mb-4">
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 mb-1">{job.title}</h1>
                            <p className="text-xl text-indigo-700 font-semibold">{job.company}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold text-green-600">{job.salary ? `$${job.salary}` : 'Negotiable'}</p>
                            <span className="text-sm text-gray-500">{job.salary ? 'Annual Salary' : 'Salary'}</span>
                        </div>
                    </div>

                    <div className="mb-6 space-y-2 text-gray-700">
                        <div className="flex items-center space-x-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                            </svg>
                            <p><strong>Location:</strong> {job.location}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M10 2a6 6 0 00-6 6v2a6 6 0 006 6h4a2 2 0 002-2v-4a6 6 0 00-6-6h-4z" />
                            </svg>
                            <p><strong>Type:</strong> <span className="font-medium bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full text-sm">{job.jobType}</span></p>
                        </div>
                        <div className="flex items-center space-x-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path fillRule="evenodd" d="M19 10a9 9 0 11-18 0 9 9 0 0118 0zM12 10a2 2 0 10-4 0 2 2 0 004 0zM8 10a4 4 0 118 0 4 4 0 01-8 0z" clipRule="evenodd" />
                            </svg>
                            <p><strong>Posted By:</strong> {job.user.name}</p>
                        </div>
                    </div>

                    <h3 className="text-2xl font-bold text-gray-800 mb-3 border-t pt-4">Full Description</h3>
                    <div className="prose max-w-none">
                        {/* Simple splitting by newline to simulate paragraphs */}
                        {job.description.split('\n').map((line, index) => (
                            <p key={index} className="mb-4 text-gray-700 leading-relaxed">{line}</p>
                        ))}
                    </div>
                </div>

                {/* --- Application Column (1/3) --- */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-xl shadow-2xl border border-indigo-200 sticky top-4">
                        <h3 className="text-xl font-bold text-center text-indigo-700 mb-4">Ready to Apply?</h3>

                        {isApplied ? (
                            <div className="text-center py-6 bg-green-50 rounded-lg border border-green-300">
                                <p className="text-lg font-semibold text-green-700">Application Submitted!</p>
                                <p className="text-sm text-gray-600 mt-2">Check your status in 'My Applications'.</p>
                            </div>
                        ) : !isLoggedIn ? (
                            <div className="text-center py-6">
                                <p className="text-lg font-semibold text-gray-700 mb-3">Login to Apply</p>
                                <Link to="/login" className="w-full inline-flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-md font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition duration-150">
                                    Sign In
                                </Link>
                            </div>
                        ) : user.role === 'employer' ? (
                             <div className="text-center py-6 bg-yellow-50 rounded-lg border border-yellow-300">
                                <p className="text-lg font-semibold text-yellow-700">You are an Employer</p>
                                <p className="text-sm text-gray-600 mt-2">Employers cannot apply for their own posted jobs.</p>
                            </div>
                        ) : (
                            <ApplyForm jobId={id} onSuccess={handleApplicationSuccess} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobDetail;