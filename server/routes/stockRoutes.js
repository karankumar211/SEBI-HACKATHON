/*
 * routes/stockRoutes.js
 * This file defines all the API routes related to stock data.
 */

const express = require('express');
const router = express.Router();

// Import controller functions
const {
  searchStock,
  getStockDetails,
  getLivePrice,
  getIntradayData, // The newly added controller function
  getQuarterlyStatement,
  getIpoHistory
} = require('../controllers/stockController');

// --- Define Routes ---

// Route to search for a stock
// GET /api/stocks/search/:query
router.get('/search/:query', searchStock);

// Route to get detailed company information
// GET /api/stocks/details/:symbol
router.get('/details/:symbol', getStockDetails);

// Route to get the live price of a stock
// GET /api/stocks/price/:symbol
router.get('/price/:symbol', getLivePrice);

// Route to get intraday time series data for charts (NEW)
// GET /api/stocks/intraday/:symbol
router.get('/intraday/:symbol', getIntradayData);

// Route to get quarterly financial statements
// GET /api/stocks/financials/:symbol
router.get('/financials/:symbol', getQuarterlyStatement);

// Route to get IPO history of a stock
// GET /api/stocks/ipo/:symbol
router.get('/ipo/:symbol', getIpoHistory);

module.exports = router;

