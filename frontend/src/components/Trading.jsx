import { useState } from 'react'

export default function Trading({ selectedSymbol, currentPrice }) {
  const [tradeType, setTradeType] = useState('buy')
  const [amount, setAmount] = useState('')
  const [price, setPrice] = useState('')
  const [username, setUsername] = useState('')

  const handlePlaceOrder = (e) => {
    e.preventDefault()
    alert(`Order placed:\n${tradeType.toUpperCase()}\n${amount} ${selectedSymbol.split('USDT')[0]}\n@$${price || currentPrice}`)
    setAmount('')
    setPrice('')
  }

  return (
    <div className="form-section">
      <div className="section-title">💱 Place Order - {selectedSymbol}</div>

      <form onSubmit={handlePlaceOrder}>
        <div className="form-group">
          <label>Your Trader ID / Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            required
          />
        </div>

        <div className="form-group">
          <label>Order Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setTradeType('buy')}
              style={{
                background: tradeType === 'buy' ? 'linear-gradient(90deg, #00ff00, #00aa00)' : 'transparent',
                color: tradeType === 'buy' ? '#000' : '#00ff00',
                border: tradeType === 'buy' ? 'none' : '1px solid #00ff00',
                fontWeight: 'bold'
              }}
            >
              🟢 BUY
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setTradeType('sell')}
              style={{
                background: tradeType === 'sell' ? 'linear-gradient(90deg, #ff0000, #aa0000)' : 'transparent',
                color: tradeType === 'sell' ? '#000' : '#ff0000',
                border: tradeType === 'sell' ? 'none' : '1px solid #ff0000',
                fontWeight: 'bold'
              }}
            >
              🔴 SELL
            </button>
          </div>
        </div>

        <div className="form-group">
          <label>Amount ({selectedSymbol.replace('USDT', '')})</label>
          <input
            type="number"
            step="0.00000001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00000000"
            required
          />
        </div>

        <div className="form-group">
          <label>Price per Unit (USDT)</label>
          <input
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={currentPrice.toFixed(2)}
          />
          {price && (
            <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#888' }}>
              Total: {(parseFloat(amount || 0) * parseFloat(price || 0)).toFixed(2)} USDT
            </div>
          )}
        </div>

        <div className="btn-group">
          <button type="submit" className="btn-primary">
            {tradeType === 'buy' ? '🟢 Place Buy' : '🔴 Place Sell'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setAmount('')
              setPrice('')
              setUsername('')
            }}
          >
            Clear
          </button>
        </div>
      </form>

      <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255, 0, 255, 0.1)', borderRadius: '6px', fontSize: '0.9rem', color: '#888' }}>
        <strong>ℹ️ Current Market Price:</strong> ${currentPrice.toFixed(currentPrice < 1 ? 8 : 2)}
      </div>
    </div>
  )
}
