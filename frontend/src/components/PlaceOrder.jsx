import { useState } from 'react'

export default function PlaceOrder({ selectedPair, onPlaceOrder }) {
  const [orderType, setOrderType] = useState('buy')
  const [amount, setAmount] = useState('')
  const [price, setPrice] = useState('')
  const [username, setUsername] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onPlaceOrder({
      username,
      type: orderType,
      symbol: selectedPair,
      amount: parseFloat(amount),
      price: parseFloat(price),
    })
    setAmount('')
    setPrice('')
    setUsername('')
  }

  return (
    <div className="content-section">
      <h2>🛒 Place Order</h2>
      <form onSubmit={handleSubmit} style={{maxWidth: '500px'}}>
        <div className="form-group">
          <label>Your Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            required
          />
        </div>

        <div className="form-group">
          <label>Trading Pair</label>
          <input
            type="text"
            value={selectedPair}
            disabled
            style={{opacity: 0.6}}
          />
        </div>

        <div className="form-group">
          <label>Order Type</label>
          <select value={orderType} onChange={(e) => setOrderType(e.target.value)}>
            <option value="buy">🟢 Buy</option>
            <option value="sell">🔴 Sell</option>
          </select>
        </div>

        <div className="form-group">
          <label>Amount ({selectedPair.split('/')[0]})</label>
          <input
            type="number"
            step="0.00000001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
          />
        </div>

        <div className="form-group">
          <label>Price (per unit in {selectedPair.split('/')[1]})</label>
          <input
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0.00"
            required
          />
        </div>

        <button type="submit" className="primary">
          {orderType === 'buy' ? '🟢 Place Buy Order' : '🔴 Place Sell Order'}
        </button>
      </form>
    </div>
  )
}
