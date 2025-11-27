import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/crypto_market'
});

// Initialize database
async function initDb() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        username VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        balance DECIMAL(20, 8) DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS trading_pairs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        symbol VARCHAR(20) UNIQUE NOT NULL,
        base_asset VARCHAR(10) NOT NULL,
        quote_asset VARCHAR(10) NOT NULL,
        current_price DECIMAL(20, 8) NOT NULL DEFAULT 1,
        high_24h DECIMAL(20, 8),
        low_24h DECIMAL(20, 8),
        volume_24h DECIMAL(20, 2),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id),
        pair_id UUID NOT NULL REFERENCES trading_pairs(id),
        order_type VARCHAR(10) NOT NULL,
        side VARCHAR(4) NOT NULL,
        price DECIMAL(20, 8) NOT NULL,
        quantity DECIMAL(20, 8) NOT NULL,
        filled DECIMAL(20, 8) DEFAULT 0,
        status VARCHAR(20) NOT NULL DEFAULT 'open',
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS wallets (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL UNIQUE REFERENCES users(id),
        btc DECIMAL(20, 8) DEFAULT 0,
        eth DECIMAL(20, 8) DEFAULT 0,
        usdt DECIMAL(20, 8) DEFAULT 1000,
        binb DECIMAL(20, 8) DEFAULT 0,
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS trades (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        pair_id UUID NOT NULL REFERENCES trading_pairs(id),
        buyer_id UUID NOT NULL REFERENCES users(id),
        seller_id UUID NOT NULL REFERENCES users(id),
        price DECIMAL(20, 8) NOT NULL,
        quantity DECIMAL(20, 8) NOT NULL,
        total DECIMAL(20, 8) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('Database initialized');
  } catch (err) {
    console.error('Database initialization error:', err.message);
  }
}

// Seed initial trading pairs
async function seedPairs() {
  try {
    const pairs = [
      { symbol: 'BTC/USDT', base: 'BTC', quote: 'USDT', price: 43500 },
      { symbol: 'ETH/USDT', base: 'ETH', quote: 'USDT', price: 2300 },
      { symbol: 'BNB/USDT', base: 'BNB', quote: 'USDT', price: 610 },
      { symbol: 'SOL/USDT', base: 'SOL', quote: 'USDT', price: 195 },
      { symbol: 'XRP/USDT', base: 'XRP', quote: 'USDT', price: 2.5 },
      { symbol: 'ADA/USDT', base: 'ADA', quote: 'USDT', price: 1.12 },
      { symbol: 'DOGE/USDT', base: 'DOGE', quote: 'USDT', price: 0.45 },
      { symbol: 'ETH/BTC', base: 'ETH', quote: 'BTC', price: 0.053 }
    ];

    for (const pair of pairs) {
      await pool.query(
        `INSERT INTO trading_pairs (symbol, base_asset, quote_asset, current_price, high_24h, low_24h, volume_24h)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (symbol) DO NOTHING`,
        [pair.symbol, pair.base, pair.quote, pair.price, pair.price * 1.05, pair.price * 0.95, Math.random() * 1000000]
      );
    }
    console.log('Seeded trading pairs');
  } catch (err) {
    console.error('Seeding error:', err.message);
  }
}

// Auth middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'crypto_secret_key_2025');
    req.userId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await pool.query(
      'INSERT INTO users (email, username, password_hash) VALUES ($1, $2, $3) RETURNING id, email, username',
      [email, username, hashedPassword]
    );
    
    const user = result.rows[0];
    await pool.query('INSERT INTO wallets (user_id) VALUES ($1)', [user.id]);
    
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'crypto_secret_key_2025');
    res.json({ token, user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
    
    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(401).json({ error: 'Invalid credentials' });
    
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'crypto_secret_key_2025');
    res.json({ token, user: { id: user.id, email: user.email, username: user.username } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get trading pairs
app.get('/api/pairs', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM trading_pairs ORDER BY symbol');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get pair details
app.get('/api/pairs/:symbol', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM trading_pairs WHERE symbol = $1', [req.params.symbol]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Pair not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user wallet
app.get('/api/wallet', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM wallets WHERE user_id = $1', [req.userId]);
    const user = await pool.query('SELECT balance FROM users WHERE id = $1', [req.userId]);
    res.json({ ...result.rows[0], balance: user.rows[0].balance });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Place order
app.post('/api/orders', authMiddleware, async (req, res) => {
  try {
    const { pairId, side, price, quantity, orderType } = req.body;
    
    const orderId = uuidv4();
    await pool.query(
      `INSERT INTO orders (id, user_id, pair_id, side, price, quantity, order_type, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'open')`,
      [orderId, req.userId, pairId, side, price, quantity, orderType]
    );
    
    res.json({ id: orderId, status: 'open' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get user orders
app.get('/api/orders', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, p.symbol FROM orders o
       JOIN trading_pairs p ON o.pair_id = p.id
       WHERE o.user_id = $1 ORDER BY o.created_at DESC`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get order book
app.get('/api/orderbook/:symbol', async (req, res) => {
  try {
    const pairResult = await pool.query('SELECT id FROM trading_pairs WHERE symbol = $1', [req.params.symbol]);
    if (pairResult.rows.length === 0) return res.status(404).json({ error: 'Pair not found' });
    
    const pairId = pairResult.rows[0].id;
    
    const bids = await pool.query(
      `SELECT price, SUM(quantity - filled) as total FROM orders
       WHERE pair_id = $1 AND side = 'buy' AND status = 'open'
       GROUP BY price ORDER BY price DESC LIMIT 20`,
      [pairId]
    );
    
    const asks = await pool.query(
      `SELECT price, SUM(quantity - filled) as total FROM orders
       WHERE pair_id = $1 AND side = 'sell' AND status = 'open'
       GROUP BY price ORDER BY price ASC LIMIT 20`,
      [pairId]
    );
    
    res.json({ bids: bids.rows, asks: asks.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update price (simulated)
app.post('/api/pairs/:symbol/update', async (req, res) => {
  try {
    const { price } = req.body;
    await pool.query(
      'UPDATE trading_pairs SET current_price = $1, updated_at = NOW() WHERE symbol = $2',
      [price, req.params.symbol]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 5001;

async function start() {
  await initDb();
  await seedPairs();
  
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start().catch(console.error);
