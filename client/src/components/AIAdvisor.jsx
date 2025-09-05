import React, { useState } from 'react';
import * as api from '../services/api';

const AIAdvisor = ({ symbol }) => {
  const [advice, setAdvice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGetAdvice = async () => {
    setIsLoading(true);
    setError('');
    setAdvice('');
    try {
      const data = await api.getAIAdvice(symbol);
      console.log("Data received from API:", data); // For debugging
      
      // Ensure you use the correct key from your backend's response
      setAdvice(data.analysis || data.advice || 'No advice content found in response.');

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card ai-card">
      <h3>🤖 AI Investment Advisor</h3>
      <button onClick={handleGetAdvice} disabled={isLoading || !symbol}>
        {isLoading ? 'Analyzing...' : `Get AI Advice for ${symbol}`}
      </button>
      {error && <p className="error-message">{error}</p>}
      {advice && (
        <div className="ai-response">
          <pre>{advice}</pre>
        </div>
      )}
    </div>
  );
};

export default AIAdvisor;