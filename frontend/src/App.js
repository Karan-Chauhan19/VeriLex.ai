import './App.css';
import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivacyPage from './components/PrivacyPage';
import TermsPage from './components/TermsPage';
import FeaturesPage from './components/FeaturesPage';
import AffiliateProgramPage from './components/AffiliateProgramPage';
import ArticlesPage from './components/ArticlesPage';
import InstantProductivityArticle from './components/articles/InstantProductivityArticle';
import ReviewsPage from './components/ReviewsPage';
import ContactUsPage from './components/ContactUsPage';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import Dashboard from './components/Dashboard';
import ForgotPasswordPage from './components/ForgotPasswordPage';


function HomePage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div style={{ background: '#fff', minHeight: '100vh' }}>
      <div className="verilex-app">
        <Navbar scrolled={scrolled} />
        <div className="main-content-below-navbar">
          {/* Hero Image Section */}
          <div className="hero-image-container">
            <img
              src="/law.jpg"
              alt="Lawyer in Courtroom"
              className="hero-image"
            />
          </div>

          <main className="hero-section">
            <div className="hero-content">
              <div className="future-badge">Leading the Future of Legal Technology</div>
              <h1>
                Revolutionize Your Law Practice
                <br />
                with VeriLex<span className="dot">.ai</span>
              </h1>
              <p className="subtitle">
                Comprehensive Case Management Software with Artificial Intelligence
              </p>
            </div>
          </main>

          {/* Features Overview */}
          <section className="features-overview">
            <h2 align="center">Why Choose VeriLex.AI?</h2>
            <div className="features-list">
              <div className="feature-item">
                <div className="feature-icon">🤖</div>
                <h3>AI-Driven Automation</h3>
                <p>Automate repetitive legal tasks, deadlines, and document management so you can focus on your clients.</p>
              </div>
              <div className="feature-item">
                <div className="feature-icon">🔒</div>
                <h3>Secure Collaboration</h3>
                <p>Work seamlessly with your team and clients. Share cases, notes, and files securely in real time.</p>
              </div>
              <div className="feature-item">
                <div className="feature-icon">📈</div>
                <h3>Productivity Insights</h3>
                <p>Get instant case summaries, actionable insights, and performance analytics to grow your practice.</p>
              </div>
            </div>
          </section>

          {/* How It Works */}
          <section className="how-it-works">
            <h2 align="center">How It Works?</h2>
            <div className="how-steps">
              <div className="how-step">
                <div className="how-step-number">1</div>
                <h4>Sign Up</h4>
                <p>Create your account and select your law practice profile.</p>
              </div>
              <div className="how-step">
                <div className="how-step-number">2</div>
                <h4>Onboard Instantly</h4>
                <p>Import your cases, clients, and documents in minutes with AI-powered onboarding.</p>
              </div>
              <div className="how-step">
                <div className="how-step-number">3</div>
                <h4>Manage & Grow</h4>
                <p>Automate, collaborate, and track your firm's success from one secure platform.</p>
              </div>
            </div>
          </section>

          {/* Testimonials Preview */}
          <section className="home-testimonials">
            <h2 align="center">What Our Clients Say</h2>
            <div className="testimonials-list">
              <div className="testimonial-item">
                <p>"VeriLex.AI has completely streamlined our case management. It's a game-changer for our law firm!"</p>
                <span>- Victor W.</span>
              </div>
              <div className="testimonial-item">
                <p>"The automated review dates and AI-powered summaries save us hours every week."</p>
                <span>- Kristina O.</span>
              </div>
              <div className="testimonial-item">
                <p>"Seamless integration, easy onboarding, and powerful features make this the best legal case management software we've used!"</p>
                <span>- Cristina C.</span>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="home-cta">
            <h2>Ready to Transform Your Practice?</h2>
            <button className="cta-btn" onClick={() => window.location.href = '/signup'}>Get Started Free</button>
          </section>
        </div>
      </div>
    </div>
  );
}

function App() {
  const location = useLocation();
  const showFooter = !['/login', '/signup', '/dashboard', '/forgot-password'].includes(location.pathname);

  return (
    <div className="app-container">
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/contact" element={<ContactUsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/affiliate-program" element={<AffiliateProgramPage />} />
        <Route path="/articles" element={<ArticlesPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/articles/instant-productivity" element={<InstantProductivityArticle />} />
        <Route path="/articles/:slug" element={<ArticlesPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/" element={<HomePage />} />
      </Routes>
      {showFooter && <Footer />}
    </div>
  );
}

export default App; 