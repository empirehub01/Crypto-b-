import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'
import Markets from './components/Markets'
import Trading from './components/Trading'
import OrderBook from './components/OrderBook'

function App() {
  const [activeTab, setActiveTab] = useState('markets')
  const [symbols, setSymbols] = useState([])
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT')
  const [prices, setPrices] = useState({})
  const [orderBook, setOrderBook] = useState(null)

  const BINANCE_API = 'https://api.binance.com/api/v3'

  useEffect(() => {
    fetchSymbols()
  }, [])

  useEffect(() => {
    const priceInterval = setInterval(() => {
      fetchPrices()
    }, 1000)
    return () => clearInterval(priceInterval)
  }, [symbols])

  useEffect(() => {
    fetchOrderBook(selectedSymbol)
    const bookInterval = setInterval(() => {
      fetchOrderBook(selectedSymbol)
    }, 2000)
    return () => clearInterval(bookInterval)
  }, [selectedSymbol])

  const fetchSymbols = async () => {
    try {
      const res = await axios.get(`${BINANCE_API}/exchangeInfo`)
      const topPairs = res.data.symbols
        .filter(s => s.quoteAsset === 'USDT' && s.status === 'TRADING')
        .slice(0, 50)
      setSymbols(topPairs.map(s => s.symbol))
      if (!selectedSymbol) setSelectedSymbol(topPairs[0]?.symbol)
    } catch (err) {
      console.error('Failed to fetch symbols:', err)
    }
  }

  const fetchPrices = async () => {
    try {
      const res = await axios.get(`${BINANCE_API}/ticker/price`)
      const priceMap = {}
      res.data.forEach(item => {
        if (symbols.includes(item.symbol)) {
          priceMap[item.symbol] = parseFloat(item.price)
        }
      })
      setPrices(priceMap)
    } catch (err) {
      console.error('Failed to fetch prices:', err)
    }
  }

  const fetchOrderBook = async (symbol) => {
    try {
      const res = await axios.get(`${BINANCE_API}/depth?symbol=${symbol}&limit=20`)
      setOrderBook({
        symbol,
        bids: res.data.bids.map(b => ({ price: parseFloat(b[0]), qty: parseFloat(b[1]) })),
        asks: res.data.asks.map(a => ({ price: parseFloat(a[0]), qty: parseFloat(a[1]) }))
      })
    } catch (err) {
      console.error('Failed to fetch order book:', err)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>🖤 CRYPTO BLACK MARKET</h1>
          <p>Binance P2P Trading - Real Market Data</p>
        </div>
        <div className="header-stats">
          <span>Live Binance API</span>
        </div>
      </header>

      <nav className="nav-tabs">
        <button
          className={`nav-tab ${activeTab === 'markets' ? 'active' : ''}`}
          onClick={() => setActiveTab('markets')}
        >
          📊 Markets
        </button>
        <button
          className={`nav-tab ${activeTab === 'trading' ? 'active' : ''}`}
          onClick={() => setActiveTab('trading')}
        >
          💱 P2P Trading
        </button>
        <button
          className={`nav-tab ${activeTab === 'orderbook' ? 'active' : ''}`}
          onClick={() => setActiveTab('orderbook')}
        >
          📖 Order Book
        </button>
      </nav>

      <main className="main-content">
        {activeTab === 'markets' && (
          <Markets
            symbols={symbols}
            prices={prices}
            selectedSymbol={selectedSymbol}
            onSelectSymbol={setSelectedSymbol}
          />
        )}
        {activeTab === 'trading' && (
          <Trading selectedSymbol={selectedSymbol} currentPrice={prices[selectedSymbol] || 0} />
        )}
        {activeTab === 'orderbook' && orderBook && (
          <OrderBook orderBook={orderBook} currentPrice={prices[selectedSymbol] || 0} />
        )}
      </main>

      <footer className="footer">
        <p>⚠️ Peer-to-Peer Trading Platform | Connected to Binance APIs | Trade at your own risk</p>
      </footer>
    </div>
  )
}

export default App
