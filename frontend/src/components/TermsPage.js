import React, { useEffect, useState } from 'react';
import './TermsPage.css';
import Navbar from './Navbar';
import { useNavigate } from 'react-router-dom';

function TermsPage() {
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
    <div className="terms-page">
      <div className="verilex-app">
        <Navbar scrolled={scrolled} />

        <div className="terms-content">
          <h1>Terms of Service</h1>
          <p className="effective-date">Effective Date: March 1, 2019</p>

          <section>
            <h2>1. Acceptance of Terms</h2>
            <p>By accessing or using VeriLex.AI ("Company", "we", "our", "us") services, website, or applications, you agree to comply with and be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you should not use our services.</p>
          </section>

          <section>
            <h2>2. Changes to Terms</h2>
            <p>We reserve the right to update, modify, or replace any part of these Terms at our discretion. We will notify you of significant changes via email or through our website. Your continued use of our services after any such changes constitutes your acceptance of the new Terms.</p>
          </section>

          <section>
            <h2>3. Eligibility</h2>
            <p>To use our services, you must:</p>
            <ul>
              <li>Be at least 18 years old or the legal age in your jurisdiction.</li>
              <li>Not be prohibited from using our services under applicable laws.</li>
              <li>Provide accurate and complete registration information.</li>
            </ul>
          </section>

          <section>
            <h2>4. User Accounts</h2>
            <p>When creating an account, you agree to:</p>
            <ul>
              <li>Maintain the confidentiality of your login credentials.</li>
              <li>Be responsible for all activities under your account.</li>
              <li>Notify us immediately if you suspect unauthorized access to your account.</li>
            </ul>
          </section>

          <section>
            <h2>5. Prohibited Activities</h2>
            <p>While using our services, you agree not to:</p>
            <ul>
              <li>Violate any local, state, national, or international laws.</li>
              <li>Engage in fraudulent, misleading, or deceptive practices.</li>
              <li>Attempt to hack, disrupt, or interfere with our services or security systems.</li>
              <li>Use our services for unauthorized advertising or spam.</li>
              <li>Upload or transmit malicious software or harmful content.</li>
            </ul>
          </section>

          <section>
            <h2>6. Intellectual Property</h2>
            <p>All content, features, and functionality of our services are owned by VeriLex.AI and are protected by copyright, trademark, and other intellectual property laws. You may not reproduce, distribute, or create derivative works without our express written consent.</p>
          </section>

          <section>
            <h2>7. Privacy Policy</h2>
            <p>Your privacy is important to us. Please review our Privacy Policy, which also governs your use of our services and is incorporated into these Terms by reference.</p>
          </section>

          <section>
            <h2>8. Limitation of Liability</h2>
            <p>To the maximum extent permitted by law, VeriLex.AI shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, data, or use, arising out of or relating to your use of our services.</p>
          </section>

          <section>
            <h2>9. Termination</h2>
            <p>We may terminate or suspend your account and access to our services at any time, with or without cause, with or without notice. Upon termination, your right to use our services will cease immediately.</p>
          </section>

          <section>
            <h2>10. Governing Law</h2>
            <p>These Terms shall be governed by and construed in accordance with the laws of India, without regard to its conflict of law provisions.</p>
          </section>

          <section>
            <h2>11. Contact Information</h2>
            <p>If you have any questions about these Terms of Service, please contact us at:</p>
            <p>Email: legal@verilex.ai<br />
            Address: 402-3 Jewel annex near maruti nandan restaurant, Prahalad Nagar, Ahmedabad 380015</p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default TermsPage; 