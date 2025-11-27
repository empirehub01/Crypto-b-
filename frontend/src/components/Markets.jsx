import { useState, useMemo } from 'react'

export default function Markets({ symbols, prices, selectedSymbol, onSelectSymbol }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('symbol')

  const filteredSymbols = useMemo(() => {
    return symbols
      .filter(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => {
        if (sortBy === 'price') {
          return (prices[b] || 0) - (prices[a] || 0)
        }
        return a.localeCompare(b)
      })
  }, [symbols, prices, searchTerm, sortBy])

  return (
    <div className="content-section">
      <div className="section-title">📊 Live Markets - Binance</div>

      <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
        <input
          type="text"
          placeholder="Search pairs... (e.g., BTC, ETH)"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: 1,
            padding: '0.75rem',
            background: 'rgba(42, 42, 66, 0.8)',
            border: '1px solid #333',
            borderRadius: '6px',
            color: '#fff',
            fontSize: '1rem'
          }}
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{
            padding: '0.75rem',
            background: 'rgba(42, 42, 66, 0.8)',
            border: '1px solid #333',
            borderRadius: '6px',
            color: '#fff',
            fontSize: '1rem'
          }}
        >
          <option value="symbol">Sort: Symbol</option>
          <option value="price">Sort: Price (High)</option>
        </select>
      </div>

      <div className="grid">
        {filteredSymbols.map(symbol => {
          const price = prices[symbol] || 0
          const isSelected = symbol === selectedSymbol
          return (
            <div
              key={symbol}
              className="card"
              style={{
                borderColor: isSelected ? '#ff00ff' : '#333',
                background: isSelected
                  ? 'linear-gradient(135deg, rgba(255, 0, 255, 0.2), rgba(52, 32, 66, 0.8))'
                  : 'linear-gradient(135deg, rgba(42, 42, 66, 0.8), rgba(52, 32, 66, 0.8))',
                boxShadow: isSelected ? '0 0 20px rgba(255, 0, 255, 0.3)' : 'none'
              }}
              onClick={() => onSelectSymbol(symbol)}
            >
              <div className="card-symbol">{symbol}</div>
              <div className="card-price">${price.toFixed(price < 1 ? 8 : 2)}</div>
              <div style={{ fontSize: '0.85rem', color: '#888' }}>
                {symbol.replace('USDT', '')} Trading Pair
              </div>
            </div>
          )
        })}
      </div>

      {filteredSymbols.length === 0 && (
        <div style={{ textAlign: 'center', color: '#888', padding: '2rem' }}>
          No trading pairs found matching your search
        </div>
      )}
    </div>
  )
}
