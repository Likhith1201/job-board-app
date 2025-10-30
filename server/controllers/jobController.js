// server/controllers/jobController.js
const Job = require('../models/Job');
const Application = require('../models/Application');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');

/**
 * @desc    Get all jobs with optional filtering/search
 * @route   GET /api/jobs
 * @access  Public
 */
const getJobs = asyncHandler(async (req, res, next) => {
    // Basic filtering (Task 13: Enhanced Search)
    const query = {};
    
    // Search by keyword (title, company, description)
    if (req.query.keyword) {
        query.$or = [
            { title: { $regex: req.query.keyword, $options: 'i' } },
            { company: { $regex: req.query.keyword, $options: 'i' } },
            { description: { $regex: req.query.keyword, $options: 'i' } },
        ];
    }
    
    // Filter by location
    if (req.query.location) {
        query.location = { $regex: req.query.location, $options: 'i' };
    }

    // Filter by jobType
    if (req.query.jobType && req.query.jobType !== 'All') {
        query.jobType = req.query.jobType;
    }

    // Fetch jobs, sorting by creation date (newest first)
    const jobs = await Job.find(query).sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: jobs.length, data: jobs });
});

/**
 * @desc    Get single job by ID
 * @route   GET /api/jobs/:id
 * @access  Public
 */
const getJob = asyncHandler(async (req, res, next) => {
    const job = await Job.findById(req.params.id);

    if (!job) {
        return next(new ErrorResponse(`Job not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({ success: true, data: job });
});

/**
 * @desc    Get jobs posted by the logged-in employer
 * @route   GET /api/jobs/my-postings
 * @access  Private (Employer only)
 */
const getEmployerJobs = asyncHandler(async (req, res, next) => {
    // req.user is set by the protect middleware
    const jobs = await Job.find({ user: req.user.id }).sort({ createdAt: -1 });
    
    // For better functionality, we manually calculate applicant count for each job
    const jobsWithApplicants = await Promise.all(jobs.map(async (job) => {
        const applicantsCount = await Application.countDocuments({ jobId: job._id });
        return {
            ...job.toObject(),
            applicantsCount,
        };
    }));
    
    res.status(200).json({ success: true, count: jobsWithApplicants.length, data: jobsWithApplicants });
});


/**
 * @desc    Create new job post
 * @route   POST /api/jobs
 * @access  Private (Employer only)
 */
const createJob = asyncHandler(async (req, res, next) => {
    // Add the authenticated user ID (employer ID) to the request body
    req.body.user = req.user.id; 

    const job = await Job.create(req.body);

    res.status(201).json({
        success: true,
        data: job
    });
});

/**
 * @desc    Update a job post
 * @route   PUT /api/jobs/:id
 * @access  Private (Employer only)
 */
const updateJob = asyncHandler(async (req, res, next) => {
    let job = await Job.findById(req.params.id);

    if (!job) {
        return next(new ErrorResponse(`Job not found with id of ${req.params.id}`, 404));
    }

    // Make sure user is the job owner
    if (job.user.toString() !== req.user.id) {
        return next(new ErrorResponse(`User ${req.user.id} is not authorized to update this job`, 401));
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    res.status(200).json({ success: true, data: job });
});

/**
 * @desc    Delete a job post
 * @route   DELETE /api/jobs/:id
 * @access  Private (Employer only)
 */
const deleteJob = asyncHandler(async (req, res, next) => {
    const job = await Job.findById(req.params.id);

    if (!job) {
        return next(new ErrorResponse(`Job not found with id of ${req.params.id}`, 404));
    }

    // Make sure user is the job owner
    if (job.user.toString() !== req.user.id) {
        return next(new ErrorResponse(`User ${req.user.id} is not authorized to delete this job`, 401));
    }

    // Before deleting the job, delete all associated applications
    await Application.deleteMany({ jobId: req.params.id });

    // Delete the job itself
    await job.deleteOne();

    res.status(200).json({ success: true, data: {} });
});


/**
 * @desc    Apply to a job
 * @route   POST /api/jobs/:id/apply
 * @access  Private (Job Seeker only)
 */
const applyToJob = asyncHandler(async (req, res, next) => {
    const jobId = req.params.id;
    const jobSeekerId = req.user.id;
    const { resumeLink } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
        return next(new ErrorResponse(`Job not found with id of ${jobId}`, 404));
    }

    // Check if job seeker has already applied
    const existingApplication = await Application.findOne({ jobId, jobSeekerId });
    if (existingApplication) {
        return next(new ErrorResponse('You have already applied for this job.', 400));
    }

    const application = await Application.create({
        jobId,
        jobSeekerId,
        resumeLink,
        status: 'Pending'
    });

    res.status(201).json({ success: true, data: application });
});

module.exports = {
    getJobs,
    getJob,
    createJob,
    updateJob,
    deleteJob,
    getEmployerJobs,
    applyToJob
};