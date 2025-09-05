import React, { useState } from 'react';
import './App.css';
import SearchBar from './components/SearchBar';
import StockDetails from './components/StockDetails';
import AIChat from './components/AIChat';

function App() {
  const [selectedStock, setSelectedStock] = useState(null);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Stock Market Analysis Platform</h1>
      </header>
      <main>
        <SearchBar onStockSelect={setSelectedStock} />
        <StockDetails symbol={selectedStock} />
        <AIChat />
      </main>
      <footer>
        <p>Developed with ReactJS | API Documentation</p>
      </footer>
    </div>
  );
}

export default App;