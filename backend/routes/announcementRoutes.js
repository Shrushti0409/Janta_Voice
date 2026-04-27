const express = require('express');
const router = express.Router();
const { createAnnouncement, getAnnouncements } = require('../controllers/announcementController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/')
    .get(getAnnouncements)
    .post(protect, admin, createAnnouncement);

module.exports = router;
