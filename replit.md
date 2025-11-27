# Crypto Black Market - P2P Trading Platform

## Project Overview
A Binance-style peer-to-peer cryptocurrency trading website. Users can browse trading pairs, place buy/sell orders, and view live order books.

## Tech Stack
- **Frontend**: React 18 + Vite (port 5000)
- **Backend**: Express.js (port 3001)
- **Database**: PostgreSQL

## Directory Structure
```
frontend/          # React Vite app
  src/
    components/    # React components
    App.jsx
    main.jsx
  vite.config.js

backend/           # Express API server
  server.js
  package.json

.replit            # Replit configuration
```

## Features
- Browse crypto trading pairs with live prices
- Place buy/sell orders as peer traders
- View live order book with active orders
- Real-time order updates
- Dark theme UI with neon accents

## How to Run
The app is configured to run automatically via workflow.

## Database
- Uses PostgreSQL with automatic initialization
- Tables: trading_pairs, orders
- Pre-populated with 6 major crypto pairs (BTC, ETH, XRP, ADA, SOL, DOGE)
