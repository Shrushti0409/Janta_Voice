const express = require('express');
const router = express.Router();
const { getAllComplaints, updateComplaintStatus, getAnalytics, uploadActionImage, deleteActionImage, exportComplaintsToPDF } = require('../controllers/adminController');
const { protect, admin } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.get('/complaints', protect, admin, getAllComplaints);
router.put('/complaints/:id/status', protect, admin, updateComplaintStatus);
router.post('/complaints/:id/action-image', protect, admin, upload.single('actionImage'), uploadActionImage);
router.delete('/complaints/:id/action-image', protect, admin, deleteActionImage);
router.get('/complaints/export/pdf', protect, admin, exportComplaintsToPDF);
router.get('/analytics', protect, admin, getAnalytics);

module.exports = router;
