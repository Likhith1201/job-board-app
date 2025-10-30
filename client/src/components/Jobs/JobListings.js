// client/src/components/Jobs/JobListings.js
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

// It is highly recommended to set this in a .env file (e.g., REACT_APP_API_BASE_URL=http://localhost:5000/api)
// For now, setting a fallback if the .env variable is not read correctly
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api'; 

// Reusable Job Card Component
const JobListing = ({ job }) => (
    <Link 
        to={`/jobs/${job._id}`} 
        className="block bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition duration-300 transform hover:-translate-y-1 border border-gray-200"
    >
        <h3 className="text-xl font-bold text-gray-900 mb-1 line-clamp-1">{job.title}</h3>
        <p className="text-lg text-indigo-600 font-semibold mb-2 line-clamp-1">{job.company}</p>
        <div className="flex justify-between items-center text-sm text-gray-600">
            <span className="flex items-center space-x-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{job.location}</span>
            </span>
            <span className="text-xs font-medium bg-gray-200 text-gray-800 px-2 py-0.5 rounded-full">{job.jobType}</span>
        </div>
        <p className="text-sm text-gray-500 mt-3 line-clamp-2">{job.description}</p>
        <p className="text-md font-semibold text-green-600 mt-3">{job.salary ? `$${job.salary.toLocaleString()} / year` : 'Salary Negotiable'}</p>
    </Link>
);


const JobListings = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchParams, setSearchParams] = useState({
        keyword: '',
        location: '',
        jobType: ''
    });

    // --- Core Data Fetching Function (Wrapped in useCallback) ---
    const fetchJobs = useCallback(async () => {
        setLoading(true);
        setError(null);
        
        const params = new URLSearchParams();
        if (searchParams.keyword) params.append('keyword', searchParams.keyword);
        if (searchParams.location) params.append('location', searchParams.location);
        if (searchParams.jobType) params.append('jobType', searchParams.jobType);

        const query = params.toString();
        const url = `${API_BASE_URL}/jobs${query ? `?${query}` : ''}`;

        try {
            const res = await axios.get(url);
            setJobs(res.data.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch jobs. Please ensure your backend is running.');
            setLoading(false);
        }
    }, [searchParams.keyword, searchParams.location, searchParams.jobType]); // DEPENDENCIES

    // Fetch jobs initially and whenever a search is submitted
    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]); // Now correctly depends on fetchJobs, which changes when searchParams do.

    const handleChange = (e) => {
        setSearchParams({ ...searchParams, [e.target.name]: e.target.value });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        fetchJobs(); // Fetch with new parameters (This call is now unnecessary because the dependency array
                     // in fetchJobs would normally handle it, but since we are controlling the fetch here, 
                     // we keep the manual call and remove the individual searchParams from the useCallback deps).
    };

    const handleClearFilters = () => {
        setSearchParams({ keyword: '', location: '', jobType: '' });
        // Since we removed individual searchParams from useCallback deps, 
        // we must call fetchJobs manually after state update.
        // We use a timeout to ensure the state update is processed first.
        setTimeout(fetchJobs, 0); 
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">
                Explore Exciting Career Opportunities
            </h1>

            {/* --- Search Form --- */}
            <form onSubmit={handleSearchSubmit} className="bg-white p-6 rounded-xl shadow-lg mb-8 border border-indigo-200">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input
                        type="text"
                        name="keyword"
                        placeholder="Keyword (e.g., Engineer, Marketing)"
                        value={searchParams.keyword}
                        onChange={handleChange}
                        className="col-span-1 md:col-span-2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                    />
                    <input
                        type="text"
                        name="location"
                        placeholder="Location (e.g., Remote, NYC)"
                        value={searchParams.location}
                        onChange={handleChange}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                    />
                    <select
                        name="jobType"
                        value={searchParams.jobType}
                        onChange={handleChange}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm"
                    >
                        <option value="">All Types</option>
                        <option value="Full-Time">Full-Time</option>
                        <option value="Part-Time">Part-Time</option>
                        <option value="Contract">Contract</option>
                        <option value="Internship">Internship</option>
                    </select>
                </div>
                <div className="mt-4 flex justify-center space-x-4">
                    <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-150"
                    >
                        Search Jobs
                    </button>
                    <button
                        type="button"
                        onClick={handleClearFilters}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-6 rounded-lg shadow-md transition duration-150"
                    >
                        Clear Filters
                    </button>
                </div>
            </form>
            {/* --- End Search Form --- */}

            {loading ? (
                <div className="text-center py-20 text-gray-600">Loading job listings...</div>
            ) : error ? (
                <div className="text-center py-20 text-red-500 font-semibold">Error: {error}</div>
            ) : jobs.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-xl shadow-lg mt-10">
                    <p className="text-xl text-gray-600">No jobs found matching your criteria.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {jobs.map((job) => (
                        <JobListing key={job._id} job={job} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default JobListings;