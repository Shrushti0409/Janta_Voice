const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        title: {
            type: String,
            required: [true, 'Please add a complaint title'],
        },
        category: {
            type: String,
            required: [true, 'Please select a category'],
            enum: ['water', 'electricity', 'road', 'garbage', 'street_light', 'other'],
        },
        description: {
            type: String,
            required: [true, 'Please add a detailed description'],
        },
        mediaPaths: [
            {
                type: String,
            },
        ],
        location: {
            lat: { type: Number },
            lng: { type: Number },
            address: { type: String }
        },
        status: {
            type: String,
            enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
            default: 'Pending',
        },
        assignedDept: {
            type: String,
            default: 'Unassigned'
        },
        emergencyFlag: {
            type: Boolean,
            default: false,
        },
        adminRemarks: {
            type: String,
            default: ''
        },
        actionImage: {
            type: String,
            default: ''
        },
        upvotes: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            }
        ],
        feedback: {
            rating: { type: Number, min: 1, max: 5 },
            comment: { type: String }
        }
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Complaint', complaintSchema);
