import React, { useEffect, useState } from 'react';
import Navbar from './Navbar';  
import { useNavigate } from 'react-router-dom';

function ContactUsPage() {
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
    <div style={{ background: '#fff', minHeight: '100vh' }}>
      <div className="verilex-app">
        <Navbar scrolled={scrolled} />
        
        {/* Contact Page Content */}
        <div style={{ 
          width: '100%', 
          minHeight: '100vh',
          paddingTop: 100,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          background: '#f7fafd'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            gap: 32,
            width: '100%',
            maxWidth: 1000,
            padding: '20px 20px'
          }}>
            {/* Left Card: Contact Info */}
            <div style={{ 
              background: '#fff', 
              borderRadius: 12,
              padding: 40,
              flex: '0 0 400px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.04)'
            }}>
              {/* Phone Section */}
              <div style={{ textAlign: 'center', marginBottom: 40 }}>
                <div style={{ color: '#2563eb', fontSize: 24, marginBottom: 16 }}>📞</div>
                <h3 style={{ color: '#1a2a6c', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>Phone</h3>
                <p style={{ color: '#666', fontSize: 14, marginBottom: 12 }}>Call us now for fast and friendly support!</p>
                <a href="tel:+91 9265118439" style={{ color: '#2563eb', display: 'block', fontSize: 16, textDecoration: 'none' }}>+91 9265118439</a>
                <a href="tel:+91 7567410411" style={{ color: '#2563eb', display: 'block', fontSize: 16, textDecoration: 'none' }}>+91 7567410411</a>
              </div>

              {/* Email Section */}
              <div style={{ textAlign: 'center', marginBottom: 40 }}>
                <div style={{ color: '#2563eb', fontSize: 24, marginBottom: 16 }}>✉️</div>
                <h3 style={{ color: '#1a2a6c', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>Email</h3>
                <p style={{ color: '#666', fontSize: 14, marginBottom: 12 }}>Email us anytime for quick and reliable support!</p>
                <a href="mailto:kc879022@gmail.com" style={{ color: '#2563eb', fontSize: 16, textDecoration: 'none' }}>kc879022@gmail.com</a>
              </div>

              {/* Location Section */}
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#2563eb', fontSize: 24, marginBottom: 16 }}>📍</div>
                <h3 style={{ color: '#1a2a6c', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>Location</h3>
                <p style={{ color: '#666', fontSize: 14, lineHeight: 1.5 }}>
                  402-3 Jewel annex near maruti nandan restaurant<br />
                  Prahalad Nagar, Ahmedabad 380015
                </p>
              </div>
            </div>

            {/* Right Card: Contact Form */}
            <div style={{ 
              background: '#fff', 
              borderRadius: 12,
              padding: 40,
              flex: '0 0 400px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.04)'
            }}>
              <h2 style={{ color: '#1a2a6c', fontSize: 24, fontWeight: 600, marginBottom: 24 }}>Get in touch!</h2>
              <form>
                <div style={{ marginBottom: 16 }}>
                  <input 
                    type="text" 
                    placeholder="Your Name *" 
                    required
                    style={{ 
                      width: '100%',
                      padding: '12px 16px',
                      fontSize: 16,
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      outline: 'none'
                    }}
                  />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <input 
                    type="email" 
                    placeholder="Your Email *" 
                    required
                    style={{ 
                      width: '100%',
                      padding: '12px 16px',
                      fontSize: 16,
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      outline: 'none'
                    }}
                  />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <input 
                    type="text" 
                    placeholder="Subject" 
                    style={{ 
                      width: '100%',
                      padding: '12px 16px',
                      fontSize: 16,
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      outline: 'none'
                    }}
                  />
                </div>
                <div style={{ marginBottom: 24 }}>
                  <textarea 
                    placeholder="Comments *" 
                    required
                    rows={4}
                    style={{ 
                      width: '100%',
                      padding: '12px 16px',
                      fontSize: 16,
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      outline: 'none',
                      resize: 'vertical'
                    }}
                  />
                </div>
                <button 
                  type="submit"
                  style={{
                    width: '100%',
                    padding: '14px',
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#fff',
                    background: '#2563eb',
                    border: 'none',
                    borderRadius: 8,
                    cursor: 'pointer'
                  }}
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactUsPage; 