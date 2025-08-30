import React, { useState, useEffect } from 'react';
import './CasesPage.css';

const CasesPage = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddCase, setShowAddCase] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [stats, setStats] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  
  // Close case modal state
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [caseToClose, setCaseToClose] = useState(null);
  const [closingCaseId, setClosingCaseId] = useState(null);
  const [closingNote, setClosingNote] = useState('');
  
  // Form state for adding cases
  const [caseForm, setCaseForm] = useState({
    title: '',
    case_type: 'civil',
    status: 'active',
    priority: 'medium',
    court_name: '',
    court_location: '',
    case_number_court: '',
    filing_date: '',
    next_hearing_date: '',
    description: '',
    notes: '',
    billing_amount: '',
    payment_status: 'pending'
  });

  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchCases();
    fetchStats();
  }, []);

  const fetchCases = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/cases/', {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch cases');
      }
      
      const data = await response.json();
      setCases(data);
    } catch (err) {
      setError('Failed to load cases: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/cases/dashboard_stats/', {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched stats:', data); // Debug log
        setStats(data);
      } else {
        console.error('Failed to fetch stats:', response.status);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleAddCase = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://127.0.0.1:8000/api/cases/', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(caseForm),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create case');
      }
      
      const newCase = await response.json();
      setCases([newCase, ...cases]);
      setShowAddCase(false);
      setCaseForm({
        title: '',
        case_type: 'civil',
        status: 'active',
        priority: 'medium',
        court_name: '',
        court_location: '',
        case_number_court: '',
        filing_date: '',
        next_hearing_date: '',
        description: '',
        notes: '',
        billing_amount: '',
        payment_status: 'pending'
      });
      
      // Refresh stats immediately after adding a case
      await fetchStats();
      
    } catch (err) {
      setError('Failed to create case: ' + err.message);
    }
  };

  const handleCloseCase = (caseItem) => {
    setCaseToClose(caseItem);
    setClosingNote('');
    setShowCloseModal(true);
  };

  const confirmCloseCase = async () => {
    if (!caseToClose) return;
    const targetId = caseToClose.id;
    setClosingCaseId(targetId);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/cases/${targetId}/update_status/`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'closed'
        }),
      });
      
      if (!response.ok) {
        let detail = 'Failed to close case';
        try {
          const errData = await response.json();
          detail = errData?.error || errData?.detail || detail;
        } catch {}
        throw new Error(detail);
      }
      
      // Update the case in the local state
      setCases(cases.map(c => 
        c.id === targetId 
          ? { ...c, status: 'closed' }
          : c
      ));
      
      setShowCloseModal(false);
      setCaseToClose(null);
      setClosingNote('');
      setSuccessMessage(`Case "${caseToClose.title}" has been successfully closed.`);
      fetchStats(); // Refresh stats
    } catch (err) {
      setError('Failed to close case: ' + err.message);
    } finally {
      setClosingCaseId(null);
    }
  };

  const filteredCases = cases.filter(caseItem => {
    const matchesSearch = caseItem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         caseItem.court_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !filterStatus || caseItem.status === filterStatus;
    const matchesType = !filterType || caseItem.case_type === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  if (loading) {
    return (
      <div className="cases-loading">
        <div className="loading-spinner"></div>
        <p>Loading cases...</p>
      </div>
    );
  }

  return (
    <div className="cases-page">
      {/* Header */}
      <div className="cases-header">
        <div className="header-left">
          <h2>Case Management</h2>
          <p>Manage your legal cases and client information</p>
        </div>
        <div className="header-right">
          <button 
            className="add-case-btn"
            onClick={() => setShowAddCase(true)}
          >
            + Add New Case
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Total Cases</h3>
            <p className="stat-number">{stats.total_cases || 0}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚖️</div>
          <div className="stat-content">
            <h3>Active Cases</h3>
            <p className="stat-number">{stats.active_cases || 0}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>Closed Cases</h3>
            <p className="stat-number">{stats.closed_cases || 0}</p>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="cases-filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search cases by title or court..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-controls">
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
            <option value="on_hold">On Hold</option>
            <option value="settled">Settled</option>
            <option value="dismissed">Dismissed</option>
          </select>
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="">All Types</option>
            <option value="civil">Civil</option>
            <option value="criminal">Criminal</option>
            <option value="corporate">Corporate</option>
            <option value="family">Family</option>
            <option value="property">Property</option>
            <option value="contract">Contract</option>
            <option value="employment">Employment</option>
            <option value="intellectual_property">Intellectual Property</option>
            <option value="tax">Tax</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      {/* Cases Table */}
      <div className="cases-table-container">
        <table className="cases-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Court</th>
              <th>Filing Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCases.map(caseItem => (
              <tr key={caseItem.id}>
                <td className="case-title">{caseItem.title}</td>
                <td className="case-type">{caseItem.case_type}</td>
                <td>
                  <span className={`status-badge ${caseItem.status}`}>
                    {caseItem.status}
                  </span>
                </td>
                <td>
                  <span className={`priority-badge ${caseItem.priority}`}>
                    {caseItem.priority}
                  </span>
                </td>
                <td className="court-name">{caseItem.court_name}</td>
                <td className="filing-date">{caseItem.filing_date}</td>
                <td className="actions">
                  {caseItem.status !== 'closed' ? (
                  <button 
                    className="action-btn close-btn"
                    onClick={() => handleCloseCase(caseItem)}
                    disabled={closingCaseId === caseItem.id}
                  >
                    {closingCaseId === caseItem.id ? 'Closing...' : 'Close Case'}
                  </button>
                  ) : (
                    <span className="closed-indicator">Case Closed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredCases.length === 0 && (
          <div className="no-cases">
            <p>No cases found matching your criteria.</p>
            <button 
              className="add-case-btn"
              onClick={() => setShowAddCase(true)}
            >
              Add Your First Case
            </button>
          </div>
        )}
      </div>

      {/* Add Case Modal */}
      {showAddCase && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add New Case</h3>
              <button 
                className="close-btn"
                onClick={() => setShowAddCase(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleAddCase} className="case-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Case Title *</label>
                  <input
                    type="text"
                    value={caseForm.title}
                    onChange={(e) => setCaseForm({...caseForm, title: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Case Type *</label>
                  <select
                    value={caseForm.case_type}
                    onChange={(e) => setCaseForm({...caseForm, case_type: e.target.value})}
                    required
                  >
                    <option value="civil">Civil</option>
                    <option value="criminal">Criminal</option>
                    <option value="corporate">Corporate</option>
                    <option value="family">Family</option>
                    <option value="property">Property</option>
                    <option value="contract">Contract</option>
                    <option value="employment">Employment</option>
                    <option value="intellectual_property">Intellectual Property</option>
                    <option value="tax">Tax</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Status *</label>
                  <select
                    value={caseForm.status}
                    onChange={(e) => setCaseForm({...caseForm, status: e.target.value})}
                    required
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="closed">Closed</option>
                    <option value="on_hold">On Hold</option>
                    <option value="settled">Settled</option>
                    <option value="dismissed">Dismissed</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Priority *</label>
                  <select
                    value={caseForm.priority}
                    onChange={(e) => setCaseForm({...caseForm, priority: e.target.value})}
                    required
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Court Name *</label>
                  <input
                    type="text"
                    value={caseForm.court_name}
                    onChange={(e) => setCaseForm({...caseForm, court_name: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Court Location</label>
                  <input
                    type="text"
                    value={caseForm.court_location}
                    onChange={(e) => setCaseForm({...caseForm, court_location: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Filing Date *</label>
                  <input
                    type="date"
                    value={caseForm.filing_date}
                    onChange={(e) => setCaseForm({...caseForm, filing_date: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Next Hearing Date</label>
                  <input
                    type="date"
                    value={caseForm.next_hearing_date}
                    onChange={(e) => setCaseForm({...caseForm, next_hearing_date: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={caseForm.description}
                  onChange={(e) => setCaseForm({...caseForm, description: e.target.value})}
                  rows="3"
                />
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowAddCase(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Create Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

             {/* Close Case Modal */}
       {showCloseModal && caseToClose && (
         <div className="modal-overlay">
           <div className="modal">
             <div className="modal-header">
               <h3>Close Case</h3>
               <button 
                 className="close-btn"
                 onClick={() => setShowCloseModal(false)}
               >
                 ×
               </button>
             </div>
             <div className="modal-content">
               <p>Are you sure you want to close case <strong>{caseToClose.title}</strong>?</p>
               <p>This action cannot be undone.</p>
               
               <div className="form-group" style={{ marginTop: '16px' }}>
                 <label>Closing Note (Optional)</label>
                 <textarea
                   value={closingNote}
                   onChange={(e) => setClosingNote(e.target.value)}
                   placeholder="Add a note about why this case is being closed..."
                   rows="3"
                   style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                 />
               </div>
             </div>
             <div className="modal-actions">
                <button 
                 className="secondary-btn"
                 onClick={() => setShowCloseModal(false)}
                 disabled={closingCaseId !== null}
                >
                 Cancel
               </button>
               <button 
                 className="danger-btn"
                 onClick={confirmCloseCase}
                 disabled={closingCaseId !== null}
               >
                 {closingCaseId !== null ? 'Closing...' : 'Confirm Close'}
               </button>
             </div>
           </div>
         </div>
       )}

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      {successMessage && (
        <div className="success-message">
          {successMessage}
          <button onClick={() => setSuccessMessage('')}>×</button>
        </div>
      )}
    </div>
  );
};

export default CasesPage;
