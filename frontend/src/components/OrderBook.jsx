export default function OrderBook({ orderBook, currentPrice }) {
  if (!orderBook) return null

  const maxQty = Math.max(
    ...orderBook.bids.map(b => b.qty),
    ...orderBook.asks.map(a => a.qty)
  )

  const OrderRow = ({ price, qty, isBid, maxQty, currentPrice }) => {
    const total = price * qty
    const isNearPrice = Math.abs(price - currentPrice) / currentPrice < 0.01
    
    return (
      <div
        className="order-row"
        style={{
          background: isNearPrice ? 'rgba(255, 255, 0, 0.1)' : isBid ? 'rgba(0, 255, 0, 0.05)' : 'rgba(255, 0, 0, 0.05)',
          opacity: 0.7 + (qty / maxQty) * 0.3
        }}
      >
        <div>
          <div className="order-row-label">PRICE</div>
          <div className="order-row-value" style={{ color: isBid ? '#00ff00' : '#ff0000' }}>
            ${price.toFixed(2)}
          </div>
        </div>
        <div>
          <div className="order-row-label">AMOUNT</div>
          <div className="order-row-value">{qty.toFixed(4)}</div>
        </div>
        <div>
          <div className="order-row-label">TOTAL</div>
          <div className="order-row-value">${total.toFixed(2)}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="content-section">
      <div className="section-title">📖 Live Order Book - {orderBook.symbol}</div>

      <div className="order-book">
        <div className="order-side bids">
          <h3>🟢 BUY ORDERS (Bids)</h3>
          <div className="order-rows">
            {orderBook.bids.map((bid, idx) => (
              <OrderRow key={idx} price={bid.price} qty={bid.qty} isBid maxQty={maxQty} currentPrice={currentPrice} />
            ))}
          </div>
        </div>

        <div className="order-side asks">
          <h3>🔴 SELL ORDERS (Asks)</h3>
          <div className="order-rows">
            {orderBook.asks.map((ask, idx) => (
              <OrderRow key={idx} price={ask.price} qty={ask.qty} isBid={false} maxQty={maxQty} currentPrice={currentPrice} />
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255, 255, 0, 0.1)', borderRadius: '6px', fontSize: '0.9rem', color: '#ff0' }}>
        <strong>📊 Current Spread:</strong> ${(Math.min(...orderBook.asks.map(a => a.price)) - Math.max(...orderBook.bids.map(b => b.price))).toFixed(2)} USDT
      </div>
    </div>
  )
}
