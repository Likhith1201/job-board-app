// server/routes/jobRoutes.js
const express = require('express');
const { 
    getJobs, 
    getJob, 
    createJob, 
    updateJob, 
    deleteJob, 
    getEmployerJobs, 
    applyToJob 
} = require('../controllers/jobController');

const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Public Routes 
router.route('/').get(getJobs);
router.route('/:id').get(getJob);

// Application route (Protected for jobseeker)
router.route('/:id/apply').post(protect, authorize('jobseeker'), applyToJob);

// Employer Routes 
router.route('/my-postings').get(protect, authorize('employer'), getEmployerJobs);
router.route('/').post(protect, authorize('employer'), createJob);
router.route('/:id')
    .put(protect, authorize('employer'), updateJob)
    .delete(protect, authorize('employer'), deleteJob);

module.exports = router;