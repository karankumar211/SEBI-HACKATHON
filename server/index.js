const express = require('express');
const cors = require('cors');
require('dotenv').config(); // Loads environment variables from .env file

// Import routes
const companyRoutes = require('./routes/companyRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');

// Initialize Express app
const app = express();

// Middleware
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // To parse JSON bodies in requests

// Define API routes
app.use('/api/company', companyRoutes);
app.use('/api/chatbot', chatbotRoutes);

// Simple root route to check if server is running
app.get('/', (req, res) => {
  res.send('Stock Analysis API is running... 🚀');
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});