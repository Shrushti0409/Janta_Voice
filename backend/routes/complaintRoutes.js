const express = require('express');
const router = express.Router();
const { createComplaint, getMyComplaints, getComplaints, upvoteComplaint } = require('../controllers/complaintController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.route('/')
    .get(protect, getComplaints)
    .post(protect, upload.array('media', 3), createComplaint); // Allow up to 3 files

router.get('/my', protect, getMyComplaints);
router.put('/:id/upvote', protect, upvoteComplaint);

module.exports = router;
