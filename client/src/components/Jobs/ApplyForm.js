import React, { useState } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_BASE_URL + '/applications';

const ApplyForm = ({ jobId, onSuccess }) => {
    const [formData, setFormData] = useState({ resumeLink: '' });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        
        try {
            const token = localStorage.getItem('token');
            await axios.post(
                `${API_URL}/${jobId}`, 
                formData, 
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            
            if (onSuccess) {
                onSuccess();
            }
        } catch (err) {
            console.error('Application error:', err);
            // Check for specific error message (e.g., already applied)
            const errMsg = err.response?.data?.error || 'Failed to submit application. Please try again.';
            setError(errMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-800 mb-2">Submit Your Resume Link</h4>
            
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 text-sm rounded-lg" role="alert">
                    {error}
                </div>
            )}

            <div>
                <label 
                    htmlFor="resumeLink" 
                    className="block text-sm font-medium text-gray-700 mb-1"
                >
                    Resume/Portfolio Link (e.g., Google Drive, LinkedIn)
                </label>
                <input
                    id="resumeLink"
                    name="resumeLink"
                    type="url"
                    required
                    value={formData.resumeLink}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 shadow-sm text-sm"
                    placeholder="https://drive.google.com/..."
                />
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-md text-md font-semibold text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-150 disabled:opacity-50"
            >
                {loading ? 'Submitting...' : 'Apply Now'}
            </button>
        </form>
    );
};

export default ApplyForm;