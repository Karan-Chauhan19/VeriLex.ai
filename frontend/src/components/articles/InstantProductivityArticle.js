import React, { useEffect, useState } from 'react';
import '../ArticlesPage.css';
import Navbar from '../Navbar';
import { useNavigate } from 'react-router-dom';

function InstantProductivityArticle() {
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
            <h1>VeriLex.AI: AI-Powered Law Practice Setup for Instant Productivity</h1>
            <p className="article-date">Jan. 23, 2025</p>

            <section className="article-section">
              <h2>Revolutionizing Law Practice with AI-Powered Onboarding</h2>
              <p>
                VeriLex.AI is setting a new standard in legal case management, offering a seamless and automated 
                way for law firms to establish their digital offices in mere minutes. With support for 
                <strong>74 pre-configured law practice profiles</strong>, lawyers specializing in family law, 
                criminal defense, corporate litigation, and beyond can launch their workflows without the usual 
                hassle of manual setup.
              </p>
              <p>The AI-driven onboarding process ensures:</p>
              <ul>
                <li>Automatic configuration of case templates and workflows tailored to the firm's specialty.</li>
                <li>Effortless customization of dashboards, client management, and document handling.</li>
                <li>Streamlined collaboration tools that instantly connect team members and external partners.</li>
              </ul>
              <p>
                This cutting-edge solution eliminates setup complexities, allowing legal professionals to focus 
                entirely on case strategy and client service rather than administrative burdens.
              </p>
            </section>

            <section className="article-section">
              <h2>Key Benefits of AI-Powered Setup</h2>
              <p>
                The instant productivity features of VeriLex.AI provide numerous advantages for law practices:
              </p>
              <ul>
                <li><strong>Time Savings:</strong> Reduce setup time from days to minutes</li>
                <li><strong>Error Reduction:</strong> AI ensures consistent and accurate configuration</li>
                <li><strong>Scalability:</strong> Easy to adapt as your practice grows</li>
                <li><strong>Specialization:</strong> Tailored workflows for specific legal areas</li>
              </ul>
            </section>

            <section className="article-section">
              <h2>Future of Legal Technology</h2>
              <p>
                VeriLex.AI represents the future of legal technology, where AI-powered tools enhance human 
                capabilities rather than replace them. By automating routine setup tasks, legal professionals 
                can focus on what they do best: providing exceptional legal services to their clients.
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

export default InstantProductivityArticle; 