import React, { useEffect, useState } from 'react';
import './AffiliateProgramPage.css';
import Navbar from './Navbar';
import { useNavigate } from 'react-router-dom';

function AffiliateProgramPage() {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="affiliate-page">
      <div className="verilex-app">
        <Navbar scrolled={scrolled} />

        <div className="affiliate-content">
          <div className="affiliate-hero">
            <h1>Affiliate Program</h1>
            <div className="commission-badge">
              Earn 20% referral commission
            </div>
            <h2>
              Become an affiliate today and earn a generous 20% commission on every payment 
              made by customers you refer to us during their first 12 months!
            </h2>
            <button className="contact-btn" onClick={() => navigate('/contact')}>
              Contact Us To Join
            </button>
          </div>

          <div className="affiliate-benefits">
            <h3>Why Join Our Affiliate Program?</h3>
            <div className="benefits-grid">
              <div className="benefit-card">
                <div className="benefit-icon">💰</div>
                <h4>High Commission Rate</h4>
                <p>Earn 20% commission on all referral payments for a full year</p>
              </div>
              <div className="benefit-card">
                <div className="benefit-icon">🤝</div>
                <h4>Long-term Partnership</h4>
                <p>12-month commission period for each referred customer</p>
              </div>
              <div className="benefit-card">
                <div className="benefit-icon">📊</div>
                <h4>Performance Tracking</h4>
                <p>Monitor your referrals and earnings in real-time</p>
              </div>
              <div className="benefit-card">
                <div className="benefit-icon">🛠️</div>
                <h4>Marketing Support</h4>
                <p>Access to promotional materials and resources</p>
              </div>
            </div>
          </div>

          <div className="how-it-works">
            <h3>How It Works</h3>
            <div className="steps-grid">
              <div className="step-card">
                <div className="step-number">1</div>
                <h4>Sign Up</h4>
                <p>Contact us to join our affiliate program and get your unique referral link</p>
              </div>
              <div className="step-card">
                <div className="step-number">2</div>
                <h4>Share & Promote</h4>
                <p>Share your referral link with potential customers through your network</p>
              </div>
              <div className="step-card">
                <div className="step-number">3</div>
                <h4>Earn Commissions</h4>
                <p>Earn 20% commission on all payments made by your referrals for 12 months</p>
              </div>
            </div>
          </div>

          <div className="contact-section">
            <h3>Ready to Start Earning?</h3>
            <p>Contact us today to learn more about our affiliate program and start earning commissions!</p>
            <button className="contact-btn" onClick={() => navigate('/contact')}>
              Get Started
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AffiliateProgramPage; 