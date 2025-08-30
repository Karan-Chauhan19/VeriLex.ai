import React, { useEffect, useState } from 'react';
import './ReviewsPage.css';
import Navbar from './Navbar';
import { useNavigate } from 'react-router-dom';

function ReviewsPage() {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const reviews = [
    {
      text: "VeriLex.AI is a great platform. The program has completely streamlined our case management, deadlines, tasks, and collaboration have never been easier. In addition, the automated Review Dates and AI-powered case summaries save us hours every week, keeping our firm organized and efficient. It is incredibly user friendly and has been a game-changer for our law firm. It is the best legal case management software we have used and I recommend it for law firms of any size.",
      author: "Victor W."
    },
    {
      text: "VeriLex.AI has single-handedly granted us the peace of mind to fully focus on our clients and the law, without worry of ever missing a diary date, deadline, or appearance - a true pioneer in the world of case management software.",
      author: "Kristina O."
    },
    {
      text: "VeriLex.AI is able to provide a case summary all in one clean view for easy access. Best case management software out there!",
      author: "Stephen S."
    },
    {
      text: "The case notes notification feature allows for coherent collaboration within the file.",
      author: "Francis L."
    },
    {
      text: "Seamless integration, easy onboarding, and powerful features make this the best legal case management software we've used!",
      author: "Cristina C."
    },
    {
      text: "The diary date system keeps the cases moving forward and helps the practitioner stay on task.",
      author: "Philip F."
    },
    {
      text: "VeriLex.AI is incredibly user-friendly with a clean interface making it easy to navigate and use efficiently!",
      author: "Mary Anne C."
    },
    {
      text: "VeriLex.AI is an integral part of our practice allowing us to manage a high volume caseload seamlessly from workflow, to appearances, to billing and reporting. This platform is a game changer.",
      author: "Michael G."
    }
  ];

  return (
    <div className="reviews-page">
      <div className="verilex-app">
        <Navbar scrolled={scrolled} />

        <div className="reviews-main-container">
          <div className="reviews-header">
            <h1>Reviews</h1>
            <p className="reviews-subtitle">
              Real Firms. Real Results. These Are the Latest Reviews from Ambitious Law Practices Revolutionizing Their Workflow with Our AI Platform.
            </p>
          </div>
          <div className="reviews-list">
            {reviews.map((review, index) => (
              <div key={index} className="review-card">
                <div className="review-text">
                  <p>"{review.text}"</p>
                </div>
                <div className="review-author">
                  <span className="author-name">{review.author}</span>
                  <span className="author-title"> {review.title}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReviewsPage; 