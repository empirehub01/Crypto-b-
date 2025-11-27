import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Trading pairs data
const tradingPairs = [
  { id: 1, symbol: 'BTC/USDT', name: 'Bitcoin', price: 43500, change24h: 2.5, high24h: 44200, low24h: 42800, volume: 1200000 },
  { id: 2, symbol: 'ETH/USDT', name: 'Ethereum', price: 2300, change24h: 1.8, high24h: 2350, low24h: 2250, volume: 950000 },
  { id: 3, symbol: 'BNB/USDT', name: 'Binance Coin', price: 610, change24h: 3.2, high24h: 625, low24h: 595, volume: 520000 },
  { id: 4, symbol: 'SOL/USDT', name: 'Solana', price: 195, change24h: -1.5, high24h: 198, low24h: 191, volume: 340000 },
  { id: 5, symbol: 'XRP/USDT', name: 'Ripple', price: 2.5, change24h: 0.8, high24h: 2.55, low24h: 2.45, volume: 280000 },
  { id: 6, symbol: 'ADA/USDT', name: 'Cardano', price: 1.12, change24h: 1.2, high24h: 1.14, low24h: 1.09, volume: 210000 },
  { id: 7, symbol: 'DOGE/USDT', name: 'Dogecoin', price: 0.45, change24h: 2.1, high24h: 0.46, low24h: 0.43, volume: 180000 },
  { id: 8, symbol: 'ETH/BTC', name: 'Ethereum vs Bitcoin', price: 0.053, change24h: -0.5, high24h: 0.054, low24h: 0.052, volume: 95000 }
];

// Users data
const users = {};
let orderIdCounter = 1;
const orders = {};
const wallets = {};

// API: Get all trading pairs
app.get('/api/pairs', (req, res) => {
  res.json(tradingPairs);
});

// API: Get pair details
app.get('/api/pairs/:id', (req, res) => {
  const pair = tradingPairs.find(p => p.id === parseInt(req.params.id));
  if (!pair) return res.status(404).json({ error: 'Pair not found' });
  res.json(pair);
});

// API: Register user
app.post('/api/auth/register', (req, res) => {
  const { email, username, password } = req.body;
  if (!email || !username || !password) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  if (users[email]) return res.status(400).json({ error: 'Email already exists' });
  
  users[email] = { email, username, password };
  wallets[email] = { BTC: 0, ETH: 0, USDT: 1000, BNB: 0 };
  res.json({ success: true, token: `token_${Date.now()}`, user: { email, username } });
});

// API: Login user
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!users[email]) return res.status(401).json({ error: 'Invalid credentials' });
  if (users[email].password !== password) return res.status(401).json({ error: 'Invalid credentials' });
  
  res.json({ success: true, token: `token_${Date.now()}`, user: { email, username: users[email].username } });
});

// API: Get wallet
app.get('/api/wallet/:email', (req, res) => {
  const wallet = wallets[req.params.email];
  if (!wallet) return res.status(404).json({ error: 'Wallet not found' });
  res.json(wallet);
});

// API: Place order
app.post('/api/orders', (req, res) => {
  const { email, pairId, side, price, quantity } = req.body;
  if (!email || !pairId || !side || !price || !quantity) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  
  const orderId = orderIdCounter++;
  orders[orderId] = { id: orderId, email, pairId, side, price, quantity, status: 'open', timestamp: new Date() };
  res.json({ success: true, orderId });
});

// API: Get user orders
app.get('/api/orders/:email', (req, res) => {
  const userOrders = Object.values(orders).filter(o => o.email === req.params.email);
  res.json(userOrders);
});

// API: Get order book
app.get('/api/orderbook/:pairId', (req, res) => {
  const pairId = parseInt(req.params.pairId);
  const pairOrders = Object.values(orders).filter(o => o.pairId === pairId && o.status === 'open');
  
  const bids = pairOrders.filter(o => o.side === 'buy').sort((a, b) => b.price - a.price).slice(0, 15);
  const asks = pairOrders.filter(o => o.side === 'sell').sort((a, b) => a.price - b.price).slice(0, 15);
  
  res.json({ bids, asks });
});

// Serve index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Crypto Black Market server running on http://0.0.0.0:${PORT}`);
});
