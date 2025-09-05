/*
 * controllers/stockController.js
 * This is where the core logic for fetching stock data resides.
 * We now use two APIs for better data coverage:
 * 1. Alpha Vantage: For search, company overview, live prices, and intraday data.
 * 2. Financial Modeling Prep (FMP): For more reliable quarterly financials and IPO data.
 */

const axios = require('axios');

// API Keys and Base URLs from environment variables
const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY;
const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query';

const FMP_API_KEY = process.env.FMP_API_KEY;
const FMP_BASE_URL = 'https://financialmodelingprep.com/api/v3';


// --- Helper Function for Alpha Vantage API Calls ---
const fetchFromAlphaVantage = async (params) => {
    try {
        const response = await axios.get(ALPHA_VANTAGE_BASE_URL, { params: { ...params, apikey: ALPHA_VANTAGE_API_KEY } });
        console.log('Alpha Vantage Raw Response:', JSON.stringify(response.data, null, 2));

        if (response.data["Note"]) {
            return { error: 'API rate limit exceeded. Please wait a moment before trying again.', status: 429 };
        }
        if (response.data["Error Message"]) {
            return { error: response.data["Error Message"], status: 400 };
        }
        return response.data;
    } catch (error) {
        console.error('Axios request to Alpha Vantage failed:', error.message);
        return { error: 'Failed to fetch data from the financial provider.', status: 500 };
    }
};

// --- Controller Functions (Using Alpha Vantage) ---

// Search for a stock symbol
const searchStock = async (req, res) => {
    const data = await fetchFromAlphaVantage({ function: 'SYMBOL_SEARCH', keywords: req.params.query });
    if (data.error) return res.status(data.status || 500).json({ message: data.error });
    if (!data.bestMatches || data.bestMatches.length === 0) {
        return res.status(404).json({ message: 'No stocks found matching that query.' });
    }
    res.json(data.bestMatches);
};

// Get company overview and details
const getStockDetails = async (req, res) => {
    const data = await fetchFromAlphaVantage({ function: 'OVERVIEW', symbol: req.params.symbol });
    if (data.error) return res.status(data.status || 500).json({ message: data.error });
    if (Object.keys(data).length === 0) {
        return res.status(404).json({ message: `Details not found for symbol ${req.params.symbol}. It may be an invalid symbol.` });
    }
    res.json(data);
};

// Get live stock price (real-time quote)
const getLivePrice = async (req, res) => {
    const data = await fetchFromAlphaVantage({ function: 'GLOBAL_QUOTE', symbol: req.params.symbol });
    if (data.error) return res.status(data.status || 500).json({ message: data.error });
    const quote = data['Global Quote'];
    if (!quote || Object.keys(quote).length === 0) {
        return res.status(404).json({ message: `Live price data not found for symbol ${req.params.symbol}.` });
    }
    res.json(quote);
};

// ** NEW ** Get intraday time series data
const getIntradayData = async (req, res) => {
    const symbol = req.params.symbol;
    // Allow interval to be specified in query, default to 5min
    const interval = req.query.interval || '5min'; 
    const validIntervals = ['1min', '5min', '15min', '30min', '60min'];

    if (!validIntervals.includes(interval)) {
        return res.status(400).json({ message: `Invalid interval. Must be one of: ${validIntervals.join(', ')}` });
    }

    const data = await fetchFromAlphaVantage({
        function: 'TIME_SERIES_INTRADAY',
        symbol: symbol,
        interval: interval
    });

    if (data.error) return res.status(data.status || 500).json({ message: data.error });

    const timeSeriesKey = `Time Series (${interval})`;
    const timeSeries = data[timeSeriesKey];

    if (!timeSeries || Object.keys(timeSeries).length === 0) {
        return res.status(404).json({ message: `Intraday data not found for symbol ${symbol}. The market may be closed or the symbol is invalid.` });
    }
    res.json(timeSeries);
};


// --- Controller Functions (Using Financial Modeling Prep) ---

// Get quarterly earnings reports
const getQuarterlyStatement = async (req, res) => {
    try {
        const symbol = req.params.symbol.split('.')[0]; // FMP doesn't need the .BSE suffix
        const url = `${FMP_BASE_URL}/income-statement/${symbol}?period=quarter&apikey=${FMP_API_KEY}`;
        const response = await axios.get(url);

        if (response.data && response.data.length > 0) {
            res.json(response.data);
        } else {
            res.status(404).json({ message: `Quarterly financial data not found for symbol ${req.params.symbol}.` });
        }
    } catch (error) {
        console.error('FMP API Error for Financials:', error.message);
        res.status(500).json({ message: 'Failed to fetch financial statements.' });
    }
};

// Get IPO information
const getIpoHistory = async (req, res) => {
    try {
        const symbol = req.params.symbol.split('.')[0]; // FMP doesn't need the .BSE suffix
        const url = `${FMP_BASE_URL}/profile/${symbol}?apikey=${FMP_API_KEY}`;
        const response = await axios.get(url);

        if (response.data && response.data.length > 0 && response.data[0].ipoDate) {
            const companyProfile = response.data[0];
            res.json({
                symbol: companyProfile.symbol,
                name: companyProfile.companyName,
                ipoDate: companyProfile.ipoDate,
                exchange: companyProfile.exchangeShortName
            });
        } else {
            res.status(404).json({ message: `IPO information not found for symbol ${req.params.symbol}.` });
        }
    } catch (error) {
        console.error('FMP API Error for IPO Info:', error.message);
        res.status(500).json({ message: 'Failed to fetch IPO information.' });
    }
};


module.exports = {
  searchStock,
  getStockDetails,
  getLivePrice,
  getIntradayData, // Export the new function
  getQuarterlyStatement,
  getIpoHistory
};

