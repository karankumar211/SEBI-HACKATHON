const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');

// GET /api/company/INFY.NS
router.get('/:symbol', companyController.getCompanyData);

module.exports = router;