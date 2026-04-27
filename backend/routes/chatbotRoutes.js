const express = require('express');
const router = express.Router();
const { chatWithGrok } = require('../controllers/chatbotController');

// POST /api/chatbot
// Public route — no auth required so even unauthenticated users can ask questions
router.post('/', chatWithGrok);

module.exports = router;