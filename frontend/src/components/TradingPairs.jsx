export default function TradingPairs({ pairs, onSelectPair }) {
  return (
    <div className="content-section">
      <h2>📊 Trading Pairs</h2>
      <div className="grid">
        {pairs.map(pair => (
          <div key={pair.id} className="card" onClick={() => onSelectPair(pair.symbol)}>
            <h3>{pair.symbol}</h3>
            <p className={`price ${pair.change24h < 0 ? 'down' : ''}`}>
              ${pair.price}
            </p>
            <p style={{color: pair.change24h < 0 ? '#ff0000' : '#00ff00'}}>
              {pair.change24h > 0 ? '+' : ''}{pair.change24h}%
            </p>
            <p>Vol: ${(pair.volume / 1000000).toFixed(2)}M</p>
          </div>
        ))}
      </div>
    </div>
  )
}
