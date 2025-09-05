/*
 * controllers/analysisController.js
 * This controller integrates with a generative AI model to provide financial advice.
 * It will gather data, construct a detailed prompt, and call the AI API.
 *
 * We will use Google's Gemini API for this. You'll need a GEMINI_API_KEY in your .env.
 */

const axios = require('axios');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${GEMINI_API_KEY}`;
const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query';
const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY;

// --- Helper to fetch all necessary data for analysis ---
const getComprehensiveStockData = async (symbol) => {
    const overviewPromise = axios.get(ALPHA_VANTAGE_BASE_URL, { params: { function: 'OVERVIEW', symbol, apikey: ALPHA_VANTAGE_API_KEY } });
    const earningsPromise = axios.get(ALPHA_VANTAGE_BASE_URL, { params: { function: 'EARNINGS', symbol, apikey: ALPHA_VANTAGE_API_KEY } });
    const quotePromise = axios.get(ALPHA_VANTAGE_BASE_URL, { params: { function: 'GLOBAL_QUOTE', symbol, apikey: ALPHA_VANTAGE_API_KEY } });

    const [overviewRes, earningsRes, quoteRes] = await Promise.all([overviewPromise, earningsPromise, quotePromise]);

    return {
        overview: overviewRes.data,
        earnings: earningsRes.data,
        quote: quoteRes.data['Global Quote']
    };
};

const callGeminiAPI = async (prompt) => {
    try {
        const payload = {
            contents: [{ parts: [{ text: prompt }] }]
        };
        const response = await axios.post(GEMINI_API_URL, payload);
        return response.data.candidates[0].content.parts[0].text;
    } catch (error) {
        console.error("Gemini API Error:", error.response ? error.response.data : error.message);
        return "Error: Could not get analysis from AI model.";
    }
};

// --- Controller Functions ---

const getInvestmentAdvice = async (req, res) => {
    const { symbol } = req.body;
    if (!symbol) {
        return res.status(400).json({ message: 'Stock symbol is required.' });
    }

    try {
        const data = await getComprehensiveStockData(symbol);

        // Construct a detailed prompt for the AI
        const prompt = `
            Act as an expert stock market analyst. Provide a detailed investment analysis for the company with symbol ${symbol}.
            Here is the data:
            - Company Overview: ${JSON.stringify(data.overview)}
            - Latest Quote: ${JSON.stringify(data.quote)}
            - Quarterly Earnings: ${JSON.stringify(data.earnings?.quarterlyEarnings?.slice(0, 4))}

            Based on this data, provide the following in a clear, structured format:
            1.  **Company Summary**: A brief overview of what the company does.
            2.  **Financial Health**: Analyze its recent quarterly performance and key financial metrics.
            3.  **Market Position**: Comment on its market position based on the provided description and industry.
            4.  **Risk Factors**: Identify potential risks for investors (e.g., market volatility, competition, profitability issues).
            5.  **Investment Recommendation**: Conclude with a clear recommendation - "Good to Invest," "Neutral," or "High-Risk/Avoid." Justify your reasoning.

            Your response should be professional, insightful, and easy for a retail investor to understand.
        `;
        
        const analysis = await callGeminiAPI(prompt);
        res.json({ analysis });

    } catch (error) {
        console.error("Error in getInvestmentAdvice:", error.message);
        res.status(500).json({ message: "Failed to generate investment advice." });
    }
};

const handleChat = async (req, res) => {
    const { message, context } = req.body; // context could include stock symbols etc.
    if (!message) {
        return res.status(400).json({ message: 'A message is required for the chat.' });
    }

    const prompt = `
        You are a helpful and friendly financial AI assistant. A user is asking a question about the stock market.
        User's question: "${message}"
        
        Previous context (if any): "${context || 'None'}"

        Provide a clear, concise, and helpful answer. Do not give direct, unqualified financial advice. Instead, educate the user and provide balanced perspectives.
    `;

    const response = await callGeminiAPI(prompt);
    res.json({ reply: response });
};

module.exports = {
    getInvestmentAdvice,
    handleChat
};
