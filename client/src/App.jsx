import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import Header from './components/Header';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Trading from './components/Trading';
import Wallet from './components/Wallet';

const API_URL = import.meta.env.DEV ? 'http://localhost:5001/api' : '/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [pairs, setPairs] = useState([]);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchPairs();
    }
  }, [token]);

  const fetchPairs = async () => {
    try {
      const res = await axios.get(`${API_URL}/pairs`);
      setPairs(res.data);
    } catch (err) {
      console.error('Failed to fetch pairs:', err);
    }
  };

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    setToken(token);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setCurrentPage('dashboard');
  };

  if (!token) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <Header user={user} onLogout={handleLogout} />
      <div className="nav-tabs">
        <button 
          className={currentPage === 'dashboard' ? 'active' : ''} 
          onClick={() => setCurrentPage('dashboard')}
        >
          Dashboard
        </button>
        <button 
          className={currentPage === 'trading' ? 'active' : ''} 
          onClick={() => setCurrentPage('trading')}
        >
          Trading
        </button>
        <button 
          className={currentPage === 'wallet' ? 'active' : ''} 
          onClick={() => setCurrentPage('wallet')}
        >
          Wallet
        </button>
      </div>

      <div className="content">
        {currentPage === 'dashboard' && <Dashboard pairs={pairs} />}
        {currentPage === 'trading' && <Trading pairs={pairs} />}
        {currentPage === 'wallet' && <Wallet />}
      </div>
    </div>
  );
}

export default App;
