const express = require('express');
const router = express.Router();
const { createFeedback, getAllFeedback } = require('../controllers/feedbackController');
const { protect, admin } = require('../middlewares/authMiddleware');

// Public route to submit feedback
router.post('/', createFeedback);

// Admin route to view all feedback
router.get('/', protect, admin, getAllFeedback);

module.exports = router;
