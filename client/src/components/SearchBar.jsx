import React, { useState } from 'react';
import * as api from '../services/api';

const SearchBar = ({ onStockSelect }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (query.length < 2) return;
    
    setIsLoading(true);
    setError('');
    setResults([]);

    try {
      const data = await api.searchStocks(query);
      setResults(data);
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (symbol) => {
    onStockSelect(symbol);
    setQuery('');
    setResults([]);
  };

  return (
    <div className="search-container">
      <form onSubmit={handleSearch}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a stock (e.g., Zomato, TCS)"
        />
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Searching...' : 'Search'}
        </button>
      </form>
      {error && <p className="error-message">{error}</p>}
      {results.length > 0 && (
        <ul className="search-results">
          {results.map((stock) => (
            <li key={stock['1. symbol']} onClick={() => handleSelect(stock['1. symbol'])}>
              <strong>{stock['1. symbol']}</strong> - {stock['2. name']}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;