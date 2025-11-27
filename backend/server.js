import express from 'express'
import cors from 'cors'
import pkg from 'pg'
import { fileURLToPath } from 'url'
import path from 'path'

const { Pool } = pkg
const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/crypto_market'
})

// Initialize database
async function initDb() {
  try {
    const client = await pool.connect()
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS trading_pairs (
        id SERIAL PRIMARY KEY,
        symbol VARCHAR(20) UNIQUE,
        price DECIMAL(20, 8),
        change24h DECIMAL(10, 2),
        volume DECIMAL(20, 2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100),
        type VARCHAR(10),
        symbol VARCHAR(20),
        amount DECIMAL(20, 8),
        price DECIMAL(20, 8),
        total DECIMAL(20, 2),
        status VARCHAR(20) DEFAULT 'open',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Insert default pairs if they don't exist
    const result = await client.query('SELECT COUNT(*) as count FROM trading_pairs')
    if (result.rows[0].count === 0) {
      const pairs = [
        { symbol: 'BTC/USD', price: 42500.00, change24h: 2.45, volume: 28500000000 },
        { symbol: 'ETH/USD', price: 2250.00, change24h: 1.20, volume: 15600000000 },
        { symbol: 'XRP/USD', price: 2.15, change24h: -0.85, volume: 3200000000 },
        { symbol: 'ADA/USD', price: 0.98, change24h: 3.10, volume: 980000000 },
        { symbol: 'SOL/USD', price: 198.50, change24h: -1.50, volume: 2100000000 },
        { symbol: 'DOGE/USD', price: 0.38, change24h: 5.20, volume: 890000000 }
      ]
      
      for (const pair of pairs) {
        await client.query(
          'INSERT INTO trading_pairs (symbol, price, change24h, volume) VALUES ($1, $2, $3, $4)',
          [pair.symbol, pair.price, pair.change24h, pair.volume]
        )
      }
    }

    client.release()
    console.log('Database initialized successfully')
  } catch (err) {
    console.error('Database initialization failed:', err)
    if (process.env.NODE_ENV === 'production') {
      process.exit(1)
    }
  }
}

// Routes
app.get('/api/pairs', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM trading_pairs ORDER BY symbol')
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch pairs' })
  }
})

app.get('/api/orders', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders WHERE status = $1 ORDER BY created_at DESC', ['open'])
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch orders' })
  }
})

app.post('/api/orders', async (req, res) => {
  try {
    const { username, type, symbol, amount, price } = req.body
    const total = amount * price

    await pool.query(
      'INSERT INTO orders (username, type, symbol, amount, price, total) VALUES ($1, $2, $3, $4, $5, $6)',
      [username, type, symbol, amount, price, total]
    )

    res.json({ success: true, message: 'Order placed successfully' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to place order' })
  }
})

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Start server
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`)
  initDb()
})
