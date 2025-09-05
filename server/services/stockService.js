const axios = require('axios');
const fs = require('fs');
const path = require('path');
const aiService = require('./aiService');

// Load our local company data once
const companyDataPath = path.join(__dirname, '..', 'data', 'companies.json');
const allCompaniesData = JSON.parse(fs.readFileSync(companyDataPath, 'utf-8'));

const getCompanyDashboardData = async (symbol) => {
  // 1. Get static data from our JSON file
  const staticData = allCompaniesData[symbol];
  if (!staticData) {
    throw new Error('Company data not found');
  }

  // 2. Fetch LIVE data from an external API (simulated here)
  // In a real app, you would use process.env.STOCK_API_URL and process.env.STOCK_API_KEY
  // Example URL for Alpha Vantage:
  // const livePriceUrl = `${process.env.STOCK_API_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${process.env.STOCK_API_KEY}`;
  // const historicalDataUrl = `${process.env.STOCK_API_URL}?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${process.env.STOCK_API_KEY}`;
  
  // Simulating API calls to avoid needing a real key for this example
  const liveRate = { price: (Math.random() * (1500 - 1400) + 1400).toFixed(2), change: (Math.random() * 20 - 10).toFixed(2) };
  const graphData = {
      '2024-09-01': '1350.50',
      '2024-12-01': '1420.75',
      '2025-03-01': '1480.00',
      '2025-06-01': '1410.20',
      '2025-09-04': liveRate.price
  };

  // 3. Combine all data
  const combinedData = {
    ...staticData,
    liveRate: liveRate,
    graphData: graphData
  };

  // 4. Get AI-driven advice
  const aiAdvice = aiService.generateInvestmentAdvice(combinedData);

  // 5. Construct the final dashboard object
  const dashboardData = {
    about: combinedData.about,
    name: combinedData.name,
    liveRate: combinedData.liveRate,
    analysis: {
        objective: combinedData.ipoAnalysis.objective,
        riskFactors: combinedData.ipoAnalysis.riskFactors
    },
    aiAdvice: aiAdvice,
    quarterlyInfo: combinedData.quarterlyInfo,
    graphData: combinedData.graphData
  };

  return dashboardData;
};

module.exports = { getCompanyDashboardData };