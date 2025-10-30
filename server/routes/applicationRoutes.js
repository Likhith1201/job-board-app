// server/routes/applicationRoutes.js
const express = require('express');
const { 
    getJobSeekerApplications, 
    getJobApplicants, 
    updateApplicationStatus 
} = require('../controllers/applicationController');

const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Routes for Job Seekers
router.get('/my-applications', protect, authorize('jobseeker'), getJobSeekerApplications);

// Routes for Employers
router.get('/job/:jobId', protect, authorize('employer'), getJobApplicants);
router.put('/:id/status', protect, authorize('employer'), updateApplicationStatus);

module.exports = router;