import React, { useEffect, useState } from 'react';
import './PrivacyPage.css';
import Navbar from './Navbar';
import { useNavigate } from 'react-router-dom';

function PrivacyPage() {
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
    <div className="privacy-page">
      <div className="verilex-app">
        <Navbar scrolled={scrolled} />

        <div className="privacy-content">
          <h1>Privacy Policy</h1>
          <p className="effective-date">Effective Date: March 27, 2024</p>

          <section>
            <h2>1. Introduction</h2>
            <p>Welcome to VeriLex.AI ("Company", "we", "our", "us"). Your privacy is critically important to us. This Privacy Policy outlines how we collect, use, store, and protect your personal information when you use our services. By using our website, applications, or services, you consent to the practices described in this Privacy Policy.</p>
          </section>

          <section>
            <h2>2. Information We Collect</h2>
            <h3>2.1 Personal Information</h3>
            <ul>
              <li>Full name</li>
              <li>Email address</li>
              <li>Mailing address</li>
              <li>Phone number</li>
              <li>Payment details (e.g., credit card number, billing address)</li>
            </ul>

            <h3>2.2 Automatically Collected Information</h3>
            <ul>
              <li>IP address</li>
              <li>Browser type and version</li>
              <li>Device information</li>
              <li>Time zone settings</li>
              <li>Pages visited and actions taken on our website</li>
            </ul>

            <h3>2.3 Cookies and Tracking Technologies</h3>
            <p>We use cookies, web beacons, and similar tracking technologies to monitor activity on our services and hold certain information. You can control the use of cookies through your browser settings.</p>
          </section>

          <section>
            <h2>3. How We Use Your Information</h2>
            <ul>
              <li>To provide, operate, and maintain our services</li>
              <li>To improve, personalize, and expand our website and services</li>
              <li>To process transactions and manage payments</li>
              <li>To communicate with you regarding updates, security alerts, and customer service</li>
              <li>To conduct research and analysis to enhance user experience</li>
              <li>To comply with legal obligations</li>
              <li>To prevent fraud and protect the security of our systems</li>
            </ul>
          </section>

          <section>
            <h2>4. Information Sharing and Disclosure</h2>
            <p>We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except in the following circumstances:</p>
            <ul>
              <li>With service providers who assist us in operating our website and providing services</li>
              <li>To comply with legal obligations or protect our rights</li>
              <li>In connection with a business transfer or merger</li>
              <li>With your explicit consent</li>
            </ul>
          </section>

          <section>
            <h2>5. Data Security</h2>
            <p>We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the internet or electronic storage is 100% secure.</p>
          </section>

          <section>
            <h2>6. Your Rights</h2>
            <p>You have the right to:</p>
            <ul>
              <li>Access and review your personal information</li>
              <li>Correct inaccurate or incomplete information</li>
              <li>Request deletion of your personal information</li>
              <li>Object to the processing of your personal information</li>
              <li>Withdraw consent at any time</li>
            </ul>
          </section>

          <section>
            <h2>7. Children's Privacy</h2>
            <p>Our services are not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13.</p>
          </section>

          <section>
            <h2>8. Changes to This Privacy Policy</h2>
            <p>We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Effective Date" at the top.</p>
          </section>

          <section>
            <h2>9. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy, please contact us at:</p>
            <p>Email: privacy@verilex.ai<br />
            Address: 402-3 Jewel annex near maruti nandan restaurant, Prahalad Nagar, Ahmedabad 380015</p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPage; 