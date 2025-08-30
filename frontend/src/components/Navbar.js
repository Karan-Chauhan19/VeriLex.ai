import React from 'react';
import { useNavigate } from 'react-router-dom';

function Navbar({ scrolled }) {
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    // Force a page refresh when navigating to the same route
    if (window.location.pathname === path) {
      window.location.reload();
    } else {
      navigate(path);
    }
  };

  return (
    <nav 
      className={`navbar${scrolled ? ' scrolled' : ''}`}
      style={{
        background: scrolled 
          ? 'rgba(255,255,255,0.85)' 
          : 'linear-gradient(135deg, #1a2a6c 0%, #1e3c72 60%, #2a5298 100%)',
        boxShadow: scrolled ? '0 2px 16px 0 rgba(0,0,0,0.08)' : 'none',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 32px'
      }}
    >
      {/* Logo Section */}
      <div className="navbar-logo" style={{ display: 'flex', alignItems: 'center', color: scrolled ? '#1a2a6c' : '#fff' }}>
        <img
          src={require('../assets/VeriLex.png')}
          alt="VeriLex Logo"
          style={{ height: 60, width: 60, marginRight: 0, objectFit: 'contain' }}
        />
        <span style={{ fontSize: '24px', fontWeight: '700' }}>
          VeriLex<span className="dot">.ai</span>
        </span>
      </div>

      {/* Center Navigation Menu */}
      <ul className="navbar-menu" style={{ 
        display: 'flex', 
        gap: '32px', 
        listStyle: 'none', 
        margin: 0, 
        padding: 0,
        color: scrolled ? '#1a2a6c' : '#fff',
        alignItems: 'center'
      }}>
        <li style={{ cursor: 'pointer', color: scrolled ? '#1a2a6c' : '#fff' }} onClick={() => handleNavigation('/')}>Home</li>
        <li style={{ cursor: 'pointer', color: scrolled ? '#1a2a6c' : '#fff' }} onClick={() => handleNavigation('/features')}>Features</li>
        <li style={{ cursor: 'pointer', color: scrolled ? '#1a2a6c' : '#fff' }} onClick={() => handleNavigation('/articles')}>Articles</li>
        <li style={{ cursor: 'pointer', color: scrolled ? '#1a2a6c' : '#fff' }} onClick={() => handleNavigation('/reviews')}>Reviews</li>
        <li style={{ color: scrolled ? '#1a2a6c' : '#fff', cursor: 'pointer' }} onClick={() => handleNavigation('/contact')}>Contact Us</li>
      </ul>

      {/* Login Button */}
      <button
        className="login-btn"
        onClick={() => handleNavigation('/login')}
        style={{
          padding: '8px 24px',
          border: '2px solid #2563eb',
          borderRadius: '8px',
          fontWeight: '600',
          background: 'transparent',
          cursor: 'pointer',
          transition: 'all 0.3s',
          color: scrolled ? '#1a2a6c' : '#fff',
          borderColor: '#2563eb',
          marginRight: '50px'
        }}
        onMouseEnter={(e) => {
          e.target.style.background = '#2563eb';
          e.target.style.color = '#fff';
        }}
        onMouseLeave={(e) => {
          e.target.style.background = 'transparent';
          e.target.style.color = scrolled ? '#1a2a6c' : '#fff';
        }}
      >
        Login
      </button>
    </nav>
  );
}

export default Navbar; 