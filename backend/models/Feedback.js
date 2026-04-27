const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required']
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email']
        },
        message: {
            type: String,
            required: [true, 'Message is required']
        },
        status: {
            type: String,
            enum: ['New', 'Reviewed', 'Resolved'],
            default: 'New'
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Feedback', feedbackSchema);
