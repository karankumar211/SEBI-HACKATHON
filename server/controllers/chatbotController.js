const aiService = require('../services/aiService');

const handleChatQuery = (req, res) => {
    try {
        const { query } = req.body;
        if (!query) {
            return res.status(400).json({ message: 'Query is required' });
        }

        const answer = aiService.answerChatbotQuery(query);
        res.status(200).json({ answer });

    } catch (error) {
        console.error('Error in handleChatQuery:', error.message);
        res.status(500).json({ message: 'Failed to process chat query' });
    }
}

module.exports = { handleChatQuery };