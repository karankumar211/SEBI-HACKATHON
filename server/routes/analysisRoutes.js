/*
 * routes/analysisRoutes.js
 * Defines routes related to AI-powered analysis and chat.
 */

const express = require('express');
const router = express.Router();
const { getInvestmentAdvice, handleChat } = require('../controllers/analysisController');

// Route to get a comprehensive analysis and investment advice for a stock
// ex: POST /api/analysis/advice
router.post('/advice', getInvestmentAdvice);

// Route for the conversational AI chat
// ex: POST /api/analysis/chat
router.post('/chat', handleChat);

module.exports = router;
