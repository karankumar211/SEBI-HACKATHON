const BASE_URL = 'http://localhost:5000'; // Your backend server URL

/**
 * A helper function to handle API requests and errors.
 * @param {string} url - The URL to fetch.
 * @param {object} options - The options for the fetch request.
 * @returns {Promise<any>} - The JSON response from the API.
 */
const apiRequest = async (url, options = {}) => {
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      // If the server responds with a non-2xx status, we parse the error message
      const errorData = await response.json();
      throw new Error(errorData.message || 'An unknown API error occurred.');
    }
    return response.json();
  } catch (error) {
    console.error('API Request Error:', error);
    throw error; // Re-throw the error to be caught by the component
  }
};

// 1. Stock Data API
export const searchStocks = (query) => {
  return apiRequest(`${BASE_URL}/api/stocks/search/${query}`);
};

export const getStockDetails = (symbol) => {
  return apiRequest(`${BASE_URL}/api/stocks/details/${symbol}`);
};

export const getLivePrice = (symbol) => {
  return apiRequest(`${BASE_URL}/api/stocks/price/${symbol}`);
};

export const getQuarterlyFinancials = (symbol) => {
  return apiRequest(`${BASE_URL}/api/stocks/financials/${symbol}`);
};

export const getIpoHistory = (symbol) => {
  return apiRequest(`${BASE_URL}/api/stocks/ipo/${symbol}`);
};


// 2. AI Analysis API
export const getAIAdvice = (symbol) => {
  return apiRequest(`${BASE_URL}/api/analysis/advice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symbol }),
  });
};

export const getAIChatResponse = (message) => {
  return apiRequest(`${BASE_URL}/api/analysis/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
};