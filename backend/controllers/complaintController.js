const Complaint = require('../models/Complaint');

// @desc    Create new complaint
// @route   POST /api/complaints
// @access  Private
const createComplaint = async (req, res) => {
    try {
        const { title, category, description, location, emergencyFlag } = req.body;
        
        let mediaPaths = [];
        if (req.files && req.files.length > 0) {
            mediaPaths = req.files.map(file => `/uploads/${file.filename}`);
        }

        const complaint = new Complaint({
            user: req.user._id,
            title,
            category,
            description,
            mediaPaths,
            location: location ? JSON.parse(location) : {},
            emergencyFlag: emergencyFlag === 'true' || emergencyFlag === true
        });

        const createdComplaint = await complaint.save();
        res.status(201).json(createdComplaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user's complaints
// @route   GET /api/complaints/my
// @access  Private
const getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all public complaints (for community view/upvotes)
// @route   GET /api/complaints
// @access  Private
const getComplaints = async (req, res) => {
    try {
        // Here we could implement pagination or area-wise filtering
        const complaints = await Complaint.find().sort({ createdAt: -1 }).populate('user', 'name village');
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Upvote a complaint
// @route   PUT /api/complaints/:id/upvote
// @access  Private
const upvoteComplaint = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        if (complaint.upvotes.includes(req.user._id)) {
            // Remove upvote
            complaint.upvotes = complaint.upvotes.filter((id) => id.toString() !== req.user._id.toString());
        } else {
            // Add upvote
            complaint.upvotes.push(req.user._id);
        }

        await complaint.save();
        res.json({ message: 'Upvote updated', upvotes: complaint.upvotes.length });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createComplaint,
    getMyComplaints,
    getComplaints,
    upvoteComplaint
};
