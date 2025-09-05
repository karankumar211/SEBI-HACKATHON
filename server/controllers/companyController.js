const stockService = require('../services/stockService');

const getCompanyData = async (req, res) => {
  try {
    const symbol = req.params.symbol;
    if (!symbol) {
      return res.status(400).json({ message: 'Company symbol is required' });
    }
    
    // Convert to uppercase to match our JSON keys (e.g., INFY.NS)
    const data = await stockService.getCompanyDashboardData(symbol.toUpperCase());
    res.status(200).json(data);
  } catch (error) {
    console.error('Error in getCompanyData:', error.message);
    res.status(404).json({ message: error.message || 'Failed to fetch company data' });
  }
};

module.exports = { getCompanyData };