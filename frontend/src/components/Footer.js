import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Footer.css';

function Footer() {
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    // Navigate to the path
    window.location.href = path;
    // Ensure page loads at top
    window.scrollTo(0, 0);
  };

  return (
    <footer className="footer">
      <div className="footer-content">
        <p className="footer-message">
          Stay connected with us! Follow for the latest updates, insights, and legal tech innovations, and discover how we're transforming case management with AI-powered solutions.
        </p>
        
        <div className="social-links">
          <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </a>
          <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="social-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
            </svg>
          </a>
        </div>

        <nav className="footer-nav">
          <span className="footer-link" onClick={() => handleNavigation('/privacy')}>Privacy</span>
          <span className="footer-link" onClick={() => handleNavigation('/terms')}>Terms</span>
          <span className="footer-link" onClick={() => handleNavigation('/contact')}>Contact</span>
          <span className="footer-link" onClick={() => handleNavigation('/affiliate-program')}>Affiliate Program</span>
        </nav>
      </div>
    </footer>
  );
}

export default Footer; 