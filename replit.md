# Crypto Black Market - Binance P2P Trading Platform

## Project Overview
A peer-to-peer cryptocurrency trading interface powered by real Binance API data. Users can browse live trading pairs, view order books, and place trades in a dark-themed platform styled as "Crypto Black Market".

## Tech Stack
- **Frontend**: React 18 + Vite (port 5000)
- **Backend**: Express.js (port 3001)
- **API**: Real Binance Spot Trading API (https://api.binance.com/api/v3)
- **Database**: None (Real-time API data only)

## Features
- ✅ Live market data from Binance API
- ✅ Browse 50+ trading pairs with real-time prices
- ✅ Search and sort trading pairs
- ✅ View live order book (bids/asks)
- ✅ P2P trading order placement interface
- ✅ Dark neon UI with gradient effects
- ✅ Responsive design
- ✅ Real-time price updates (1 second interval)

## How It Works
1. Frontend fetches exchange info from Binance API to get available trading pairs
2. Real-time prices update every second
3. Order book updates every 2 seconds for selected trading pair
4. Users can place orders with their trader username
5. All market data is live and directly from Binance

## Running the App
The workflow automatically starts both frontend and backend:
- Frontend runs on port 5000 (accessible via web preview)
- Backend runs on port 3001 (API server)
