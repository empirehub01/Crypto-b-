import React from 'react';
import './Header.css';

export default function Header({ user, onLogout }) {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <h1>🔥 Crypto Black Market</h1>
          <p>Decentralized Peer-to-Peer Trading</p>
        </div>
        <div className="user-info">
          {user && (
            <>
              <span>{user.username}</span>
              <button onClick={onLogout} className="logout-btn">Logout</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
