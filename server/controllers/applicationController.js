// server/controllers/applicationController.js
const Application = require('../models/Application');
const Job = require('../models/Job');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');

/**
 * @desc    Get all applications submitted by the logged-in job seeker
 * @route   GET /api/applications/my-applications
 * @access  Private (Job Seeker)
 */
const getJobSeekerApplications = asyncHandler(async (req, res, next) => {
    // Find applications by the logged-in user's ID
    const applications = await Application.find({ jobSeekerId: req.user.id })
        .populate('jobId', 'title company location'); // Get job details

    res.status(200).json({
        success: true,
        count: applications.length,
        data: applications
    });
});

/**
 * @desc    Get all applicants for a specific job (for employer)
 * @route   GET /api/applications/job/:jobId
 * @access  Private (Employer)
 */
const getJobApplicants = asyncHandler(async (req, res, next) => {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
        return next(new ErrorResponse(`Job not found with id of ${req.params.jobId}`, 404));
    }

    // Security check: Ensure the employer owns the job
    if (job.user.toString() !== req.user.id) {
        return next(new ErrorResponse('You are not authorized to view applicants for this job.', 403));
    }

    const applicants = await Application.find({ jobId: req.params.jobId })
        .populate('jobSeekerId', 'name email'); // Get applicant details

    res.status(200).json({
        success: true,
        count: applicants.length,
        data: applicants
    });
});

/**
 * @desc    Update application status (for employer)
 * @route   PUT /api/applications/:id/status
 * @access  Private (Employer)
 */
const updateApplicationStatus = asyncHandler(async (req, res, next) => {
    const { status } = req.body;

    if (!['Pending', 'Reviewed', 'Interviewing', 'Rejected'].includes(status)) {
        return next(new ErrorResponse('Invalid status provided.', 400));
    }

    let application = await Application.findById(req.params.id);

    if (!application) {
        return next(new ErrorResponse(`Application not found with id of ${req.params.id}`, 404));
    }

    // Security check: Ensure the employer owns the job related to the application
    const job = await Job.findById(application.jobId);
    if (!job || job.user.toString() !== req.user.id) {
        return next(new ErrorResponse('You are not authorized to update this application.', 403));
    }

    application.status = status;
    await application.save();

    res.status(200).json({
        success: true,
        data: application
    });
});

module.exports = {
    getJobSeekerApplications,
    getJobApplicants,
    updateApplicationStatus
};