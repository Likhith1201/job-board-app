// server/models/Application.js
const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
    jobId: {
        type: mongoose.Schema.ObjectId,
        ref: 'Job',
        required: true
    },
    jobSeekerId: { 
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    resumeLink: {
        type: String,
        required: [true, 'Please provide a link to your resume']
    },
    status: {
        type: String,
        enum: ['Pending', 'Reviewed', 'Interviewing', 'Rejected'],
        default: 'Pending'
    },
    appliedAt: {
        type: Date,
        default: Date.now
    }
});

ApplicationSchema.index({ jobId: 1, jobSeekerId: 1 }, { unique: true });

module.exports = mongoose.model('Application', ApplicationSchema);