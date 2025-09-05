import React, { useState, useEffect } from 'react';
import * as api from '../services/api';
import AIAdvisor from './AIAdvisor';

const StockDetails = ({ symbol }) => {
  const [details, setDetails] = useState(null);
  const [price, setPrice] = useState(null);
  const [financials, setFinancials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!symbol) return;

    const fetchData = async () => {
      setLoading(true);
      setError('');
      // Clear out old data before fetching new
      setDetails(null);
      setPrice(null);
      setFinancials([]);

      try {
        // Use Promise.allSettled to ensure all requests complete
        const results = await Promise.allSettled([
          api.getStockDetails(symbol),
          api.getLivePrice(symbol),
          api.getQuarterlyFinancials(symbol),
        ]);

        const [detailsResult, priceResult, financialsResult] = results;

        if (detailsResult.status === 'fulfilled') {
          setDetails(detailsResult.value);
        } else {
          console.error("Failed to fetch details:", detailsResult.reason);
        }

        if (priceResult.status === 'fulfilled') {
          setPrice(priceResult.value);
        } else {
          console.error("Failed to fetch price:", priceResult.reason);
        }

        if (financialsResult.status === 'fulfilled') {
          setFinancials(financialsResult.value);
        } else {
          console.error("Failed to fetch financials:", financialsResult.reason);
        }

      } catch (err) {
        setError(`A network error occurred. Please try again. ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [symbol]);

  if (!symbol) {
    return <div className="placeholder">Search for a stock to see its details.</div>;
  }

  if (loading) {
    return <div className="loader">Loading details for {symbol}...</div>;
  }
  
  if (!details && !price && financials.length === 0) {
      return <p className="error-message">Could not retrieve any data for {symbol}. It may be an invalid or delisted symbol.</p>
  }

  return (
    <div className="stock-details-grid">
      {details ? (
        <div className="card">
          <h3>{details.Name} ({details.Symbol})</h3>
          <p>{details.Description}</p>
          <p><strong>Sector:</strong> {details.Sector}</p>
          <p><strong>Market Cap:</strong> {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(details.MarketCapitalization)}</p>
        </div>
      ) : <div className="card"><p>Company overview not available.</p></div>}

      {price ? (
        <div className="card price-card">
          <h3>Live Price</h3>
          <p className="price-value" style={{ color: parseFloat(price['09. change']) >= 0 ? 'green' : 'red' }}>
             ₹{parseFloat(price['05. price']).toFixed(2)}
          </p>
          <p style={{ color: parseFloat(price['09. change']) >= 0 ? 'green' : 'red' }}>
            {parseFloat(price['09. change']).toFixed(2)} ({price['10. change percent']})
          </p>
          <div className="price-grid">
            <span><strong>Open:</strong> {parseFloat(price['02. open']).toFixed(2)}</span>
            <span><strong>High:</strong> {parseFloat(price['03. high']).toFixed(2)}</span>
            <span><strong>Low:</strong> {parseFloat(price['04. low']).toFixed(2)}</span>
            <span><strong>Volume:</strong> {new Intl.NumberFormat().format(price['06. volume'])}</span>
          </div>
        </div>
      ) : <div className="card"><p>Live price data not available.</p></div>}
      
      <AIAdvisor symbol={symbol} />

      {financials && financials.length > 0 ? (
        <div className="card full-width">
          <h3>Quarterly Financials</h3>
          <div className="financials-container">
            {financials.slice(0, 4).map(report => ( 
              <div key={report.date} className="financial-card">
                <h4>{report.date} ({report.period})</h4>
                <p><strong>Revenue:</strong> {new Intl.NumberFormat('en-IN').format(report.revenue)}</p>
                <p><strong>Net Income:</strong> {new Intl.NumberFormat('en-IN').format(report.netIncome)}</p>
                <p><strong>EPS:</strong> {report.eps}</p>
              </div>
            ))}
          </div>
        </div>
      ) : <div className="card full-width"><p>Quarterly financials not available.</p></div>}
    </div>
  );
};

export default StockDetails;