import React, { useEffect, useState } from 'react';
import './ArticlesPage.css';
import Navbar from './Navbar';
import { useNavigate } from 'react-router-dom';

function ArticlesPage() {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const recentArticles = [
    {
      title: "VeriLex.AI Launches in 2025: Transforming Legal Case Management",
      date: "Jan. 21, 2025",
      link: "/articles/AI-Driven-Automation"
    },
    {
      title: "VeriLex.AI: AI-Powered Law Practice Setup for Instant Productivity",
      date: "Jan. 23, 2025",
      link: "/articles/instant-productivity"
    }
  ];

  return (
    <div className="articles-page">
      <div className="verilex-app">
        <Navbar scrolled={scrolled} />

        <div className="articles-content">
          <div className="main-article">
            <h1>VeriLex.AI Launches in 2025: Transforming Legal Case Management</h1>
            <p className="article-date">Jan. 21, 2025</p>

            <section className="article-section">
              <h2>The Future of Legal Case Management is Here</h2>
              <p>
                VeriLex.AI is revolutionizing the legal industry with its groundbreaking AI-driven platform, 
                launching in 2025. Designed to streamline legal case management, the platform empowers law firms, 
                paralegals, and insurance carriers to enhance efficiency and collaboration. Whether a firm 
                specializes in family law, criminal defense, or corporate litigation, VeriLex.AI provides a 
                seamless onboarding experience with 74 pre-configured law practice profiles, ensuring a tailored 
                setup from day one. This AI-powered system simplifies case workflows by automating tedious 
                administrative tasks, allowing legal professionals to focus on client advocacy rather than paperwork.
              </p>
            </section>

            <section className="article-section">
              <h2>Key Features and Benefits</h2>
              <p>
                The platform offers a comprehensive suite of features designed to meet the diverse needs of 
                legal professionals. From automated case summaries and deadline tracking to secure client 
                collaboration tools, VeriLex.AI addresses the most pressing challenges faced by modern law 
                practices. The system's intuitive interface ensures that even the most technologically 
                challenged users can quickly adapt and begin reaping the benefits of AI-enhanced case management.
              </p>
            </section>

            <section className="article-section">
              <h2>Industry Impact</h2>
              <p>
                As the legal industry continues to evolve, the demand for efficient, technology-driven 
                solutions has never been higher. VeriLex.AI's launch represents a significant milestone in 
                the digital transformation of legal services, offering a glimpse into the future where 
                artificial intelligence and human expertise work together to deliver better outcomes for 
                clients and more sustainable practices for legal professionals.
              </p>
            </section>
          </div>

          <div className="recent-articles">
            <h3>Recent Articles</h3>
            <div className="articles-list">
              {recentArticles.map((article, index) => (
                <div key={index} className="article-card">
                  <h4 
                    className="clickable-title"
                    onClick={() => navigate(article.link)}
                    style={{ cursor: 'pointer' }}
                  >
                    {article.title}
                  </h4>
                  <p className="article-date">{article.date}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ArticlesPage; 