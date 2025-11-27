export default function OrderBook({ orders, selectedPair }) {
  const filteredOrders = orders.filter(o => o.symbol === selectedPair)
  const buyOrders = filteredOrders.filter(o => o.type === 'buy').sort((a, b) => b.price - a.price)
  const sellOrders = filteredOrders.filter(o => o.type === 'sell').sort((a, b) => a.price - b.price)

  return (
    <div className="content-section">
      <h2>📖 Order Book - {selectedPair}</h2>
      
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem'}}>
        <div>
          <h3 style={{color: '#00ff00', marginBottom: '1rem'}}>🟢 Buy Orders</h3>
          <div className="order-list">
            {buyOrders.length === 0 ? (
              <p style={{color: '#888'}}>No buy orders</p>
            ) : (
              buyOrders.map((order, i) => (
                <div key={i} className="order-item buy">
                  <div className="order-detail">
                    <label>Trader</label>
                    <value>{order.username}</value>
                  </div>
                  <div className="order-detail">
                    <label>Amount</label>
                    <value>{order.amount}</value>
                  </div>
                  <div className="order-detail">
                    <label>Price</label>
                    <value>${order.price}</value>
                  </div>
                  <div className="order-detail">
                    <label>Total</label>
                    <value>${(order.amount * order.price).toFixed(2)}</value>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <h3 style={{color: '#ff0000', marginBottom: '1rem'}}>🔴 Sell Orders</h3>
          <div className="order-list">
            {sellOrders.length === 0 ? (
              <p style={{color: '#888'}}>No sell orders</p>
            ) : (
              sellOrders.map((order, i) => (
                <div key={i} className="order-item sell">
                  <div className="order-detail">
                    <label>Trader</label>
                    <value>{order.username}</value>
                  </div>
                  <div className="order-detail">
                    <label>Amount</label>
                    <value>{order.amount}</value>
                  </div>
                  <div className="order-detail">
                    <label>Price</label>
                    <value>${order.price}</value>
                  </div>
                  <div className="order-detail">
                    <label>Total</label>
                    <value>${(order.amount * order.price).toFixed(2)}</value>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
