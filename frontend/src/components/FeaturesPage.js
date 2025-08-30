import React, { useEffect, useState } from 'react';
import './FeaturesPage.css';
import Navbar from './Navbar';

const FeaturesPage = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  const features = [
    {
      icon: '⚖️',
      title: 'Case Management',
      description:
        'Create, assign, and track cases with statuses, priorities, parties, documents, events, and notes in one place.'
    },
    {
      icon: '📅',
      title: 'Hearings & Reminders',
      description:
        'Set next hearing dates and receive automated email reminders based on user preferences (e.g., 1 day before).'
    },
    {
      icon: '📄',
      title: 'Document Center',
      description:
        'Upload and organize case documents. Quickly access orders, pleadings, evidence, and correspondence.'
    },
    {
      icon: '🤖',
      title: 'AI Analysis',
      description:
        'Analyze legal documents and get summaries, key facts, and insights using AI-powered pipelines.'
    },
    {
      icon: '🧑‍⚖️',
      title: 'Legal Chatbot (India)',
      description:
        'Ask general questions about Indian law via our Ollama-powered chatbot integrated within the dashboard.'
    },
    {
      icon: '🔐',
      title: 'Account Security',
      description:
        'Change password with email OTP verification. Additional safeguards to protect your account.'
    },
    {
      icon: '📊',
      title: 'Dashboard & Insights',
      description:
        'View total, active, and closed cases at a glance. Track deadlines and recent activity on your practice.'
    },
    {
      icon: '🧩',
      title: 'Clean UX',
      description:
        'Modern, responsive UI with a left navigation sidebar. Settings integrated directly into the dashboard.'
    }
  ];

  return (
    <div className="features-page">
      <Navbar scrolled={scrolled} />
      <header className="features-hero">
        <h1>Powerful Features for Modern Legal Teams</h1>
        <p>Everything you need to manage cases, documents, deadlines, and insights — with AI assistance.</p>
      </header>

      <section className="features-grid">
        {features.map((f, idx) => (
          <div key={idx} className="feature-card">
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.description}</p>
          </div>
        ))}
      </section>

      <section className="features-cta">
        <h2>Get Started with VeriLex.ai</h2>
        <p>Sign up now and transform your practice with intelligent, streamlined workflows.</p>
        <button className="primary-cta" onClick={() => (window.location.href = '/signup')}>Create Free Account</button>
      </section>
    </div>
  );
};

export default FeaturesPage;


