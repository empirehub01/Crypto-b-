import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Wallet.css';

const API_URL = import.meta.env.DEV ? 'http://localhost:5001/api' : '/api';

export default function Wallet() {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWallet();
    const interval = setInterval(fetchWallet, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchWallet = async () => {
    try {
      const res = await axios.get(`${API_URL}/wallet`);
      setWallet(res.data);
    } catch (err) {
      console.error('Failed to fetch wallet:', err);
    }
  };

  const handleDeposit = async (currency) => {
    setLoading(true);
    try {
      alert(`Deposit feature for ${currency} coming soon!`);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (currency) => {
    setLoading(true);
    try {
      alert(`Withdraw feature for ${currency} coming soon!`);
    } finally {
      setLoading(false);
    }
  };

  if (!wallet) {
    return <div className="wallet">Loading wallet...</div>;
  }

  const assets = [
    { symbol: 'BTC', amount: wallet.btc || 0, icon: '₿' },
    { symbol: 'ETH', amount: wallet.eth || 0, icon: 'Ξ' },
    { symbol: 'USDT', amount: wallet.usdt || 0, icon: '💵' },
    { symbol: 'BNB', amount: wallet.binb || 0, icon: '🔶' }
  ];

  return (
    <div className="wallet">
      <div className="wallet-header">
        <h2>My Wallet</h2>
        <div className="total-balance">
          <label>Total Balance</label>
          <value className="balance">${wallet.balance || 0}</value>
        </div>
      </div>

      <div className="assets-grid">
        {assets.map(asset => (
          <div key={asset.symbol} className="asset-card">
            <div className="asset-header">
              <span className="icon">{asset.icon}</span>
              <span className="symbol">{asset.symbol}</span>
            </div>
            <div className="asset-amount">
              {asset.amount.toFixed(8)}
            </div>
            <div className="asset-actions">
              <button 
                onClick={() => handleDeposit(asset.symbol)}
                disabled={loading}
                className="action-btn deposit"
              >
                Deposit
              </button>
              <button 
                onClick={() => handleWithdraw(asset.symbol)}
                disabled={loading}
                className="action-btn withdraw"
              >
                Withdraw
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="wallet-info">
        <h3>Wallet Information</h3>
        <div className="info-box">
          <p>💡 <strong>Starting Balance:</strong> Your account starts with 1000 USDT for trading.</p>
          <p>🔒 <strong>Security:</strong> All your assets are secured with advanced encryption.</p>
          <p>⚡ <strong>Deposits/Withdrawals:</strong> Coming soon with multiple blockchain networks.</p>
          <p>📊 <strong>Trading:</strong> Trade directly from your wallet without leaving the platform.</p>
        </div>
      </div>
    </div>
  );
}
