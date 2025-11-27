import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Trading.css';

const API_URL = import.meta.env.DEV ? 'http://localhost:5001/api' : '/api';

export default function Trading({ pairs }) {
  const [selectedPair, setSelectedPair] = useState(null);
  const [orderBook, setOrderBook] = useState({ bids: [], asks: [] });
  const [side, setSide] = useState('buy');
  const [orderType, setOrderType] = useState('limit');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (pairs.length > 0) {
      setSelectedPair(pairs[0].id);
    }
  }, [pairs]);

  useEffect(() => {
    if (selectedPair) {
      fetchOrderBook();
      const interval = setInterval(fetchOrderBook, 2000);
      return () => clearInterval(interval);
    }
  }, [selectedPair]);

  const fetchOrderBook = async () => {
    try {
      const pair = pairs.find(p => p.id === selectedPair);
      if (pair) {
        const res = await axios.get(`${API_URL}/orderbook/${pair.symbol}`);
        setOrderBook(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch order book:', err);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!price || !quantity) {
      alert('Please fill in price and quantity');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/orders`, {
        pairId: selectedPair,
        side,
        price: parseFloat(price),
        quantity: parseFloat(quantity),
        orderType
      });
      setPrice('');
      setQuantity('');
      await fetchOrderBook();
      alert('Order placed successfully!');
    } catch (err) {
      alert('Failed to place order: ' + err.response?.data?.error);
    } finally {
      setLoading(false);
    }
  };

  const currentPair = pairs.find(p => p.id === selectedPair);

  return (
    <div className="trading-container">
      <div className="trading-main">
        <div className="pair-selector">
          <h3>Select Trading Pair</h3>
          <div className="pair-list">
            {pairs.map(pair => (
              <button
                key={pair.id}
                className={`pair-btn ${selectedPair === pair.id ? 'active' : ''}`}
                onClick={() => setSelectedPair(pair.id)}
              >
                <span className="symbol">{pair.symbol}</span>
                <span className="price">${pair.current_price}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="price-info">
          {currentPair && (
            <>
              <h2>{currentPair.symbol}</h2>
              <div className="price-details">
                <div>
                  <span className="label">Current Price:</span>
                  <span className="value">${currentPair.current_price}</span>
                </div>
                <div>
                  <span className="label">24h High:</span>
                  <span className="value">${currentPair.high_24h}</span>
                </div>
                <div>
                  <span className="label">24h Low:</span>
                  <span className="value">${currentPair.low_24h}</span>
                </div>
                <div>
                  <span className="label">24h Volume:</span>
                  <span className="value">${currentPair.volume_24h?.toFixed(2)}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="trading-bottom">
        <div className="order-book">
          <h3>Order Book</h3>
          
          <div className="book-section asks">
            <h4>Asks (Sell Orders)</h4>
            <div className="book-list">
              {orderBook.asks.map((ask, i) => (
                <div key={i} className="book-entry">
                  <span className="price">${ask.price}</span>
                  <span className="volume">{ask.total}</span>
                </div>
              ))}
              {orderBook.asks.length === 0 && <p className="empty">No sell orders</p>}
            </div>
          </div>

          {currentPair && (
            <div className="spread">
              <span>{currentPair.symbol}</span>
              <span className="price">${currentPair.current_price}</span>
            </div>
          )}

          <div className="book-section bids">
            <h4>Bids (Buy Orders)</h4>
            <div className="book-list">
              {orderBook.bids.map((bid, i) => (
                <div key={i} className="book-entry">
                  <span className="price">${bid.price}</span>
                  <span className="volume">{bid.total}</span>
                </div>
              ))}
              {orderBook.bids.length === 0 && <p className="empty">No buy orders</p>}
            </div>
          </div>
        </div>

        <form onSubmit={handlePlaceOrder} className="order-form">
          <h3>Place Order</h3>
          
          <div className="form-row">
            <button 
              type="button" 
              className={`tab ${side === 'buy' ? 'active' : ''}`}
              onClick={() => setSide('buy')}
            >
              Buy
            </button>
            <button 
              type="button" 
              className={`tab ${side === 'sell' ? 'active' : ''}`}
              onClick={() => setSide('sell')}
            >
              Sell
            </button>
          </div>

          <div className="form-row">
            <button 
              type="button" 
              className={`tab ${orderType === 'limit' ? 'active' : ''}`}
              onClick={() => setOrderType('limit')}
            >
              Limit
            </button>
            <button 
              type="button" 
              className={`tab ${orderType === 'market' ? 'active' : ''}`}
              onClick={() => setOrderType('market')}
            >
              Market
            </button>
          </div>

          <div className="form-group">
            <label>Price (USDT)</label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Enter price"
              disabled={orderType === 'market'}
            />
          </div>

          <div className="form-group">
            <label>Quantity</label>
            <input
              type="number"
              step="0.00000001"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter quantity"
            />
          </div>

          <div className="total">
            <span>Total:</span>
            <span>{(price * quantity).toFixed(2)} USDT</span>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`submit-btn ${side}`}
          >
            {loading ? 'Placing...' : `${side.toUpperCase()} ${currentPair?.symbol}`}
          </button>
        </form>
      </div>
    </div>
  );
}
