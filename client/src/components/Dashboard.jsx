import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

const API_URL = import.meta.env.DEV ? 'http://localhost:5001/api' : '/api';

export default function Dashboard({ pairs }) {
  const [wallet, setWallet] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchWallet();
    fetchOrders();
    const interval = setInterval(() => {
      fetchWallet();
    }, 5000);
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

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/orders`);
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  };

  const generateChartData = () => {
    return Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      price: 40000 + Math.random() * 8000
    }));
  };

  return (
    <div className="dashboard">
      <div className="dashboard-grid">
        <div className="stats-section">
          <h2>Portfolio Overview</h2>
          {wallet ? (
            <div className="stats-cards">
              <div className="stat-card">
                <label>Total Balance</label>
                <value className="value">${wallet.balance || 0}</value>
              </div>
              <div className="stat-card">
                <label>BTC</label>
                <value>{wallet.btc || 0}</value>
              </div>
              <div className="stat-card">
                <label>ETH</label>
                <value>{wallet.eth || 0}</value>
              </div>
              <div className="stat-card">
                <label>USDT</label>
                <value>{wallet.usdt || 0}</value>
              </div>
            </div>
          ) : (
            <p>Loading wallet...</p>
          )}
        </div>

        <div className="chart-section">
          <h2>Market Price (BTC/USDT)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={generateChartData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="hour" stroke="#666" />
              <YAxis stroke="#666" domain={['dataMin - 500', 'dataMax + 500']} />
              <Tooltip 
                contentStyle={{ background: '#1a1a2e', border: '1px solid #f7931a' }}
                labelStyle={{ color: '#f7931a' }}
              />
              <Line type="monotone" dataKey="price" stroke="#f7931a" strokeWidth={2} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="orders-section">
        <h2>Recent Orders</h2>
        <div className="orders-table">
          <div className="table-header">
            <span>Pair</span>
            <span>Type</span>
            <span>Price</span>
            <span>Quantity</span>
            <span>Status</span>
          </div>
          {orders.slice(0, 10).map(order => (
            <div key={order.id} className="table-row">
              <span className="pair">{order.symbol}</span>
              <span className={`type ${order.side}`}>{order.side.toUpperCase()}</span>
              <span>{order.price}</span>
              <span>{order.quantity}</span>
              <span className={`status ${order.status}`}>{order.status.toUpperCase()}</span>
            </div>
          ))}
          {orders.length === 0 && <p className="empty">No orders yet</p>}
        </div>
      </div>
    </div>
  );
}
