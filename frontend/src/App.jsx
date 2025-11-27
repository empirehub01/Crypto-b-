import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'
import TradingPairs from './components/TradingPairs'
import PlaceOrder from './components/PlaceOrder'
import OrderBook from './components/OrderBook'

function App() {
  const [selectedPair, setSelectedPair] = useState('BTC/USD')
  const [pairs, setPairs] = useState([])
  const [orders, setOrders] = useState([])
  const [activeTab, setActiveTab] = useState('pairs')

  const API_BASE = import.meta.env.DEV ? 'http://localhost:3001' : ''

  useEffect(() => {
    fetchPairs()
    fetchOrders()
    const interval = setInterval(() => {
      fetchOrders()
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  const fetchPairs = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/pairs`)
      setPairs(res.data)
    } catch (err) {
      console.error('Failed to fetch pairs', err)
    }
  }

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/orders`)
      setOrders(res.data)
    } catch (err) {
      console.error('Failed to fetch orders', err)
    }
  }

  const handlePlaceOrder = async (orderData) => {
    try {
      await axios.post(`${API_BASE}/api/orders`, orderData)
      fetchOrders()
    } catch (err) {
      console.error('Failed to place order', err)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>🖤 CRYPTO BLACK MARKET</h1>
          <p>Peer-to-Peer Crypto Trading Platform</p>
        </div>
      </header>

      <div className="container">
        <nav className="tabs">
          <button className={activeTab === 'pairs' ? 'tab active' : 'tab'} onClick={() => setActiveTab('pairs')}>
            Trading Pairs
          </button>
          <button className={activeTab === 'order' ? 'tab active' : 'tab'} onClick={() => setActiveTab('order')}>
            Place Order
          </button>
          <button className={activeTab === 'book' ? 'tab active' : 'tab'} onClick={() => setActiveTab('book')}>
            Order Book
          </button>
        </nav>

        {activeTab === 'pairs' && <TradingPairs pairs={pairs} onSelectPair={setSelectedPair} />}
        {activeTab === 'order' && <PlaceOrder selectedPair={selectedPair} onPlaceOrder={handlePlaceOrder} />}
        {activeTab === 'book' && <OrderBook orders={orders} selectedPair={selectedPair} />}
      </div>

      <footer className="footer">
        <p>⚠️ This is a decentralized peer-to-peer trading platform. Trade at your own risk.</p>
      </footer>
    </div>
  )
}

export default App
