import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import veriLexLogo from '../assets/VeriLex.png';
import CasesPage from './CasesPage';
import LegalChatbot from './LegalChatbot';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [docFile, setDocFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  
  // Overview page state
  const [overviewStats, setOverviewStats] = useState({});
  const [recentCases, setRecentCases] = useState([]);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState('');
  
  // Settings state
  const [activeSettingsTab, setActiveSettingsTab] = useState('profile');
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isLoadingPassword, setIsLoadingPassword] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState('');
  const [settingsError, setSettingsError] = useState('');
  
  // Profile form state
  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    phone_number: '',
    date_of_birth: '',
    address: '',
    professional_title: '',
    law_firm: ''
  });
  
  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    email: '',
    otp: '',
    new_password: '',
    confirm_password: ''
  });
  const [otpSent, setOtpSent] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      // Redirect to login if not authenticated
      navigate('/login');
      return;
    }

    try {
      setUser(JSON.parse(userData));
    } catch (error) {
      console.error('Error parsing user data:', error);
      navigate('/login');
      return;
    }

    setIsLoading(false);
  }, [navigate]);

  // Ensure we always load the canonical user from backend (prevents stale localStorage user)
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    (async () => {
      try {
        const res = await fetch('http://localhost:8000/api/auth/user-info/', {
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.user) {
            setUser(data.user);
            localStorage.setItem('user', JSON.stringify(data.user));
          }
        }
      } catch (_) {
        // Ignore network errors; fallback to existing localStorage user
      }
    })();
  }, []);

  // Fetch overview data when tab is active
  useEffect(() => {
    if (activeTab === 'overview' && !isLoading) {
      fetchOverviewData();
    }
  }, [activeTab, isLoading]);

  // OTP countdown effect
  useEffect(() => {
    if (otpCountdown > 0) {
      const timer = setTimeout(() => setOtpCountdown(otpCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [otpCountdown]);

  // Fetch profile settings when settings tab is active
  useEffect(() => {
    if (activeTab === 'settings' && !isLoading) {
      fetchProfileSettings();
    }
  }, [activeTab, isLoading]);

  const fetchOverviewData = async () => {
    setOverviewLoading(true);
    setOverviewError('');
    const token = localStorage.getItem('token');
    
    try {
      // Fetch dashboard stats
      try {
        const statsResponse = await fetch('http://127.0.0.1:8000/api/cases/dashboard_stats/', {
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (statsResponse.ok) {
          const statsData = await statsResponse.json();
          setOverviewStats(statsData);
        } else {
          // If stats endpoint is not available, use mock data
          setOverviewStats({
            total_cases: 0,
            active_cases: 0,
            closed_cases: 0
          });
        }
      } catch (statsError) {
        console.warn('Stats endpoint not available:', statsError);
        setOverviewStats({
          total_cases: 0,
          active_cases: 0,
          closed_cases: 0
        });
      }
      
      // Fetch recent cases
      try {
        const casesResponse = await fetch('http://127.0.0.1:8000/api/cases/?ordering=-created_at&limit=5', {
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (casesResponse.ok) {
          const casesData = await casesResponse.json();
          setRecentCases(Array.isArray(casesData) ? casesData : []);
        } else {
          setRecentCases([]);
        }
      } catch (casesError) {
        console.warn('Cases endpoint not available:', casesError);
        setRecentCases([]);
      }
      
    } catch (err) {
      console.error('Error fetching overview data:', err);
      setOverviewError('Failed to load overview data. Please try again later.');
    } finally {
      setOverviewLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  

  // Settings functions
  const fetchProfileSettings = async () => {
    setIsLoadingProfile(true);
    const token = localStorage.getItem('token');
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/settings/profile/', {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setProfileForm({
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          phone_number: data.phone_number || '',
          date_of_birth: data.date_of_birth || '',
          address: data.address || '',
          professional_title: data.professional_title || '',
          law_firm: data.law_firm || ''
        });
        // Set password form email
        setPasswordForm(prev => ({ ...prev, email: user?.email || '' }));
      }
    } catch (error) {
      console.error('Error fetching profile settings:', error);
      setSettingsError('Failed to load profile settings');
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsLoadingProfile(true);
    setSettingsError('');
    setSettingsMessage('');
    
    const token = localStorage.getItem('token');
    
    try {
      // Client-side validation: require age >= 18
      if (profileForm.date_of_birth) {
        const dob = new Date(profileForm.date_of_birth);
        const today = new Date();
        const minAdultDate = new Date(
          today.getFullYear() - 18,
          today.getMonth(),
          today.getDate()
        );
        if (dob > minAdultDate) {
          setIsLoadingProfile(false);
          setSettingsError('You must be at least 18 years old.');
          return;
        }
      }

      const response = await fetch('http://127.0.0.1:8000/api/settings/profile/', {
        method: 'PUT',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileForm),
      });
      
      if (response.ok) {
        setSettingsMessage('Profile updated successfully!');
        // Update user data in localStorage
        const updatedUser = { ...user, ...profileForm };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
      } else {
        const errorData = await response.json();
        setSettingsError(errorData.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setSettingsError('Failed to update profile');
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handlePasswordChangeRequest = async (e) => {
    e.preventDefault();
    setIsLoadingPassword(true);
    setSettingsError('');
    setSettingsMessage('');
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/settings/password/request-otp/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: passwordForm.email }),
      });
      
      if (response.ok) {
        setOtpSent(true);
        setOtpCountdown(60);
        setSettingsMessage('OTP sent to your email address. Please check your inbox.');
      } else {
        let errorText = 'Failed to send OTP';
        try {
          const errorData = await response.json();
          errorText = errorData.error || errorData.detail || errorText;
        } catch (_) {}
        setSettingsError(errorText);
      }
    } catch (error) {
      console.error('Error requesting OTP:', error);
      setSettingsError('Failed to send OTP');
    } finally {
      setIsLoadingPassword(false);
    }
  };

  const handlePasswordChangeConfirm = async (e) => {
    e.preventDefault();
    setIsLoadingPassword(true);
    setSettingsError('');
    setSettingsMessage('');
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/settings/password/confirm/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(passwordForm),
      });
      
      if (response.ok) {
        setSettingsMessage('Password changed successfully!');
        setPasswordForm({
          email: user?.email || '',
          otp: '',
          new_password: '',
          confirm_password: ''
        });
        setOtpSent(false);
        setOtpCountdown(0);
      } else {
        let errorText = 'Failed to change password';
        try {
          const errorData = await response.json();
          errorText = errorData.error || errorData.detail || errorText;
        } catch (_) {}
        setSettingsError(errorText);
      }
    } catch (error) {
      console.error('Error changing password:', error);
      setSettingsError('Failed to change password');
    } finally {
      setIsLoadingPassword(false);
    }
  };

  const handleVerifyOtp = async () => {
    setSettingsError('');
    setSettingsMessage('');
    try {
      const response = await fetch('http://127.0.0.1:8000/api/settings/password/verify-otp/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: passwordForm.email, otp: passwordForm.otp })
      });
      if (response.ok) {
        setSettingsMessage('OTP verified. You can now change your password.');
      } else {
        let errorText = 'Failed to verify OTP';
        try {
          const errorData = await response.json();
          errorText = errorData.error || errorData.detail || errorText;
        } catch (_) {}
        setSettingsError(errorText);
      }
    } catch (err) {
      setSettingsError('Failed to verify OTP');
    }
  };

  const handleProfileInputChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="dashboard-overview">
            {/* Header */}
            <div className="overview-header">
              <div className="header-left">
                <h2>Dashboard Overview</h2>
                <p>Welcome back, {user?.first_name || user?.username || 'User'}! Here's what's happening with your practice.</p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-content">
                  <h3>Total Cases</h3>
                  <p className="stat-number">{overviewStats.total_cases || 0}</p>
                  <p className="stat-change positive">+12% from last month</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⚖️</div>
                <div className="stat-content">
                  <h3>Active Cases</h3>
                  <p className="stat-number">{overviewStats.active_cases || 0}</p>
                  <p className="stat-change positive">+8% from last month</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-content">
                  <h3>Closed Cases</h3>
                  <p className="stat-number">{overviewStats.closed_cases || 0}</p>
                  <p className="stat-change positive">+15% from last month</p>
                </div>
              </div>
            </div>

            {/* Dashboard Sections */}
            <div className="dashboard-sections">
              <div className="section-card">
                <div className="section-header">
                  <h3>Recent Cases</h3>
                  <button 
                    className="view-all-btn"
                    onClick={() => setActiveTab('cases')}
                  >
                    View All
                  </button>
                </div>
                <div className="case-list">
                  {overviewLoading ? (
                    <div className="loading-placeholder">
                      <div className="loading-spinner"></div>
                      <p>Loading recent cases...</p>
                    </div>
                  ) : recentCases.length > 0 ? (
                    recentCases.slice(0, 5).map(caseItem => (
                      <div key={caseItem.id} className="case-item">
                        <div className="case-info">
                          <h4>{caseItem.title}</h4>
                          <p>{caseItem.case_type} • {caseItem.court_name}</p>
                        </div>
                        <div className={`case-status ${caseItem.status}`}>
                          {caseItem.status}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-data">
                      <p>No recent cases found.</p>
                      <button 
                        className="add-case-btn"
                        onClick={() => setActiveTab('cases')}
                      >
                        Add Your First Case
                      </button>
                    </div>
                  )}
                </div>
              </div>

              
            </div>

            {overviewError && (
              <div className="error-message">
                {overviewError}
                <button onClick={() => setOverviewError('')}>×</button>
              </div>
            )}
          </div>
        );
      case 'cases':
        return <CasesPage />;
      case 'documents':
        return (
          <div className="dashboard-documents">
            <h2>Document Center</h2>
            <p>Store and analyze your legal documents</p>

            <div className="section-card" style={{ marginTop: '16px' }}>
              <h3>Instant Legal Document Analysis</h3>
              <p className="muted">Before: Reading and interpreting 100+ page case files takes hours or days.</p>
              <p className="muted">With SmartCourt AI: Upload a document → get instant summary, key facts, parties involved, applicable laws, and section highlights.</p>

              <div className="analyzer-inputs" style={{ display: 'grid', gap: '12px', marginTop: '12px' }}>
                <div>
                  <label className="input-label">Upload document (PDF/DOCX/TXT)</label>
                  <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={(e) => setDocFile(e.target.files?.[0] || null)} />
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="primary-button"
                    disabled={isAnalyzing || !docFile}
                    onClick={async () => {
                      setAnalysisError('');
                      setIsAnalyzing(true);
                      setAnalysis(null);
                      try {
                        const token = localStorage.getItem('token');
                        if (!token) {
                          throw new Error('Not authenticated');
                        }
                        const form = new FormData();
                        form.append('file', docFile);
                        // Optional: override model, default is microsoft/Phi-3-mini-4k-instruct
                        // form.append('model', 'microsoft/Phi-3-mini-4k-instruct');

                        const resp = await fetch('http://127.0.0.1:8000/api/analysis/instant/', {
                          method: 'POST',
                          headers: {
                            Authorization: `Token ${token}`,
                          },
                          body: form,
                        });
                        const data = await resp.json();
                        if (!resp.ok || data.ok === false) {
                          throw new Error(data?.detail || `Analysis failed (${resp.status})`);
                        }
                        setAnalysis(data.analysis || null);
                      } catch (err) {
                        setAnalysisError(err?.message || 'Failed to analyze document');
                      } finally {
                        setIsAnalyzing(false);
                      }
                    }}
                  >
                    {isAnalyzing ? 'Analyzing…' : 'Analyze'}
                  </button>
                  <button
                    className="secondary-button"
                    onClick={() => {
                      setDocFile(null);
                      setAnalysis(null);
                      setAnalysisError('');
                    }}
                  >
                    Reset
                  </button>
                </div>
                {analysisError && (
                  <div className="error-text" style={{ color: '#c0392b' }}>{analysisError}</div>
                )}
              </div>

              {analysis && (
                <div className="analysis-results" style={{ marginTop: '16px' }}>
                  <div className="result-section">
                    <h4>Summary</h4>
                    <ul>
                      {(analysis.summary || []).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="result-section">
                    <h4>Key Facts</h4>
                    <ul>
                      {(analysis.key_facts || []).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="result-section">
                    <h4>Parties Involved</h4>
                    <ul>
                      {(analysis.parties_involved || []).map((item, idx) => (
                        <li key={idx}>{typeof item === 'string' ? item : JSON.stringify(item)}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="result-section">
                    <h4>Applicable Laws</h4>
                    <ul>
                      {(analysis.applicable_laws || []).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="result-section">
                    <h4>Section Highlights</h4>
                    <ul>
                      {(analysis.section_highlights || []).map((item, idx) => (
                        <li key={idx}>{typeof item === 'string' ? item : JSON.stringify(item)}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      // 'analytics' tab removed
      case 'settings':
        return (
          <div className="dashboard-settings">
            <h2>Settings</h2>
                      <div className="settings-tabs">
                        <button
                          className={`settings-tab ${activeSettingsTab === 'profile' ? 'active' : ''}`}
                          onClick={() => setActiveSettingsTab('profile')}
                        >
                          Profile Settings
                        </button>
                        <button
                          className={`settings-tab ${activeSettingsTab === 'security' ? 'active' : ''}`}
                          onClick={() => setActiveSettingsTab('security')}
                        >
                          Account Security
                        </button>
                      </div>
                      
                      <div className="settings-content">
                        {settingsMessage && <div className="success-message">{settingsMessage}</div>}
                        {settingsError && <div className="error-message">{settingsError}</div>}

                        {/* Profile Settings Tab */}
                        {activeSettingsTab === 'profile' && (
                          <div className="settings-section">
                            <h3>Profile Settings</h3>
                            <form onSubmit={handleProfileSubmit} className="settings-form">
                              <div className="form-row">
                                <div className="form-group">
                                  <label>First Name</label>
                                  <input
                                    type="text"
                                    name="first_name"
                                    value={profileForm.first_name}
                                    onChange={(e) => handleProfileInputChange(e)}
                                    placeholder="Enter first name"
                                  />
                                </div>
                                <div className="form-group">
                                  <label>Last Name</label>
                                  <input
                                    type="text"
                                    name="last_name"
                                    value={profileForm.last_name}
                                    onChange={(e) => handleProfileInputChange(e)}
                                    placeholder="Enter last name"
                                  />
                                </div>
                              </div>

                              <div className="form-row">
                                <div className="form-group">
                                  <label>Phone Number</label>
                                  <input
                                    type="tel"
                                    name="phone_number"
                                    value={profileForm.phone_number}
                                    onChange={(e) => handleProfileInputChange(e)}
                                    placeholder="Enter phone number"
                                  />
                                </div>
                                <div className="form-group">
                                  <label>Date of Birth</label>
                                  <input
                                    type="date"
                                    name="date_of_birth"
                                    value={profileForm.date_of_birth}
                                    onChange={(e) => handleProfileInputChange(e)}
                                    max={(function(){
                                      const d = new Date();
                                      d.setFullYear(d.getFullYear() - 18);
                                      const mm = String(d.getMonth() + 1).padStart(2, '0');
                                      const dd = String(d.getDate()).padStart(2, '0');
                                      return `${d.getFullYear()}-${mm}-${dd}`;
                                    })()}
                                  />
                                </div>
                              </div>

                              <div className="form-group">
                                <label>Address</label>
                                <textarea
                                  name="address"
                                  value={profileForm.address}
                                  onChange={(e) => handleProfileInputChange(e)}
                                  placeholder="Enter address"
                                  rows="3"
                                />
                              </div>

                              <div className="form-row">
                                <div className="form-group">
                                  <label>Professional Title</label>
                                  <input
                                    type="text"
                                    name="professional_title"
                                    value={profileForm.professional_title}
                                    onChange={(e) => handleProfileInputChange(e)}
                                    placeholder="e.g., Attorney, Legal Counsel"
                                  />
                                </div>
                                <div className="form-group">
                                  <label>Law Firm/Organization</label>
                                  <input
                                    type="text"
                                    name="law_firm"
                                    value={profileForm.law_firm}
                                    onChange={(e) => handleProfileInputChange(e)}
                                    placeholder="Enter law firm or organization"
                                  />
                                </div>
                              </div>

                              <button type="submit" className="submit-btn" disabled={isLoadingProfile}>
                                {isLoadingProfile ? 'Updating...' : 'Update Profile'}
                              </button>
                            </form>
                          </div>
                        )}

                        {/* Account Security Tab */}
                        {activeSettingsTab === 'security' && (
                          <div className="settings-section">
                            <h3>Account Security</h3>
                            <div className="security-info">
                              <p>Change your password using email OTP verification for enhanced security.</p>
                            </div>
                            
                            {!otpSent ? (
                              <form onSubmit={handlePasswordChangeRequest} className="settings-form">
                                <div className="form-group">
                                  <label>Email Address</label>
                                  <input
                                    type="email"
                                    name="email"
                                    value={passwordForm.email}
                                    onChange={(e) => handlePasswordInputChange(e)}
                                    placeholder="Enter your email"
                                    required
                                  />
                                </div>
                                <button type="submit" className="submit-btn" disabled={isLoadingPassword}>
                                  {isLoadingPassword ? 'Sending...' : 'Send OTP'}
                                </button>
                              </form>
                            ) : (
                              <form onSubmit={handlePasswordChangeConfirm} className="settings-form">
                                <div className="form-group">
                                  <label>OTP Code</label>
                                  <input
                                    type="text"
                                    name="otp"
                                    value={passwordForm.otp}
                                    onChange={(e) => handlePasswordInputChange(e)}
                                    placeholder="Enter 6-digit OTP"
                                    maxLength="6"
                                    required
                                  />
                                  <small>OTP sent to {passwordForm.email}</small>
                                  {otpCountdown > 0 && (
                                    <small className="countdown">Resend available in {otpCountdown}s</small>
                                  )}
                                </div>

                                <div className="verify-otp-row">
                                  <button
                                    type="button"
                                    className="secondary-btn verify-btn"
                                    onClick={handleVerifyOtp}
                                    disabled={!passwordForm.otp || passwordForm.otp.length !== 6}
                                  >
                                    Verify OTP
                                  </button>
                                </div>

                                <div className="form-row">
                                  <div className="form-group">
                                    <label>New Password</label>
                                    <input
                                      type="password"
                                      name="new_password"
                                      value={passwordForm.new_password}
                                      onChange={(e) => handlePasswordInputChange(e)}
                                      placeholder="Enter new password"
                                      minLength="8"
                                      required
                                    />
                                  </div>
                                  <div className="form-group">
                                    <label>Confirm Password</label>
                                    <input
                                      type="password"
                                      name="confirm_password"
                                      value={passwordForm.confirm_password}
                                      onChange={(e) => handlePasswordInputChange(e)}
                                      placeholder="Confirm new password"
                                      minLength="8"
                                      required
                                    />
                                  </div>
                                </div>

                                <div className="form-actions">
                                  <div className="right-actions">
                                    <button type="submit" className="submit-btn" disabled={isLoadingPassword}>
                                      {isLoadingPassword ? 'Changing...' : 'Change Password'}
                                    </button>
                                  </div>
                                </div>
                              </form>
                            )}
                          </div>
                        )}
                      </div>
          </div>
        );
      case 'assistant':
        return (
          <div className="dashboard-analytics">
            <h2>Legal Assistant (India)</h2>
            <p>Ask general legal questions about Indian law.</p>
            <LegalChatbot />
          </div>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <img src={veriLexLogo} alt="VeriLex" />
            <span>VeriLex.ai</span>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          <ul>
            <li className={activeTab === 'overview' ? 'active' : ''}>
              <button onClick={() => setActiveTab('overview')}>
                <span className="nav-icon">📊</span>
                Overview
              </button>
            </li>
            <li className={activeTab === 'cases' ? 'active' : ''}>
              <button onClick={() => setActiveTab('cases')}>
                <span className="nav-icon">⚖️</span>
                Cases
              </button>
            </li>
            <li className={activeTab === 'documents' ? 'active' : ''}>
              <button onClick={() => setActiveTab('documents')}>
                <span className="nav-icon">📄</span>
                Documents
              </button>
            </li>
            {/* Analytics tab removed */}
            <li className={activeTab === 'assistant' ? 'active' : ''}>
              <button onClick={() => setActiveTab('assistant')}>
                <span className="nav-icon">🤖</span>
                Assistant
              </button>
            </li>
            <li className={activeTab === 'settings' ? 'active' : ''}>
              <button onClick={() => setActiveTab('settings')}>
                <span className="nav-icon">⚙️</span>
                Settings
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Top Header */}
        <header className="dashboard-header">
          <div className="header-left">
            <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
          </div>
          <div className="header-right">
            <div className="user-profile">
              <div className="user-avatar">
                {user?.first_name?.charAt(0) || user?.username?.charAt(0) || 'U'}
              </div>
              <div className="user-details">
                <span className="user-name">{user?.first_name || user?.username || 'User'}</span>
                <span className="user-role">Attorney</span>
              </div>
              <button onClick={handleLogout} className="logout-button">
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="dashboard-content">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
