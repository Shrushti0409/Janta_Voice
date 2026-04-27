const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
    {
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        title: {
            type: String,
            required: [true, 'Title is required']
        },
        content: {
            type: String,
            required: [true, 'Content is required']
        },
        category: {
            type: String,
            default: 'General'
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Announcement', announcementSchema);
