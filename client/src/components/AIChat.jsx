import React, { useState } from 'react';
import * as api from '../services/api';

const AIChat = () => {
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newUserMessage = { sender: 'user', text: message };
    setHistory(prev => [...prev, newUserMessage]);
    setMessage('');
    setIsLoading(true);

    try {
      const data = await api.getAIChatResponse(message);
      const newAiMessage = { sender: 'ai', text: data.response };
      setHistory(prev => [...prev, newAiMessage]);
    } catch (err) {
      const errorMessage = { sender: 'ai', text: `Sorry, I couldn't get a response. ${err.message}` };
      setHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-container card full-width">
      <h3>💬 Chat with AI Assistant</h3>
      <div className="chat-history">
        {history.map((msg, index) => (
          <div key={index} className={`chat-message ${msg.sender}`}>
            <p>{msg.text}</p>
          </div>
        ))}
        {isLoading && <div className="chat-message ai"><p>Thinking...</p></div>}
      </div>
      <form className="chat-input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask a financial question..."
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading}>Send</button>
      </form>
    </div>
  );
};

export default AIChat;