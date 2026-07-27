import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import Sidebar from '../../components/Sidebar/Sidebar';
import Navbar from '../../components/Navbar/Navbar';
import { AlertCircle, Compass, RefreshCw, Bookmark, CheckCircle, Award, ArrowLeft } from 'lucide-react';

const FundingMatches = () => {
  const navigate = useNavigate();
  const activeStartupId = localStorage.getItem('activeStartupId');

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [error, setError] = useState('');
  
  // Tab type
  const [activeType, setActiveType] = useState('investor');

  const fetchMatches = async () => {
    if (!activeStartupId) {
      setLoading(false);
      return;
    }
    try {
      setError('');
      const res = await API.get(`/matching/me?startupId=${activeStartupId}`);
      if (res.data.success) {
        setMatches(res.data.matches);
      }
    } catch (err) {
      setError('No matching evaluation completed yet.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, [activeStartupId]);

  const handleGenerateMatches = async () => {
    if (!activeStartupId) return;
    setMatching(true);
    setError('');
    try {
      const res = await API.post('/matching/generate', { startupId: activeStartupId });
      if (res.data.success) {
        setMatches(res.data.matches);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Matching run failed.');
    } finally {
      setMatching(false);
    }
  };

  const handleUpdateStatus = async (matchId, newStatus) => {
    try {
      const res = await API.put(`/matching/${matchId}`, { status: newStatus });
      if (res.data.success) {
        setMatches(prev => prev.map(m => m._id === matchId ? { ...m, status: newStatus } : m));
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const filteredMatches = matches.filter(m => m.matchType === activeType);

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <main className="main-content">
        <Navbar title="AI Funding Match Engine" />

        <div className="animate-slide-up" style={{ maxWidth: '1000px', margin: '24px auto 0', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Back button */}
          <div>
            <button
              onClick={() => navigate('/startup/dashboard')}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.9rem',
                fontWeight: 600
              }}
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>
          </div>

          {!activeStartupId ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
              <AlertCircle size={36} style={{ color: 'var(--warning)', marginBottom: '12px' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>No Concept Selected</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px', maxWidth: '400px', margin: '0 auto 20px' }}>
                Please select or submit a startup idea from the main dashboard to match with funding pools.
              </p>
              <Link to="/startup/dashboard" className="btn btn-primary">Go to Dashboard</Link>
            </div>
          ) : (
            <>
              {/* Header card */}
              <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                    <Compass size={20} style={{ color: 'var(--primary)' }} />
                    Opportunity Matchmaker
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
                    Correlates industry focus and capital needs to match with venture firms, incubators, and state grants.
                  </p>
                </div>
                
                <button
                  onClick={handleGenerateMatches}
                  disabled={matching}
                  className="btn btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <RefreshCw size={16} className={matching ? 'spin' : ''} />
                  {matching ? 'Matching pools...' : matches.length > 0 ? 'Recalculate Matches' : 'Find Matches Now'}
                </button>
              </div>

              {error && matches.length === 0 && (
                <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px', border: '1px dashed var(--border-color)' }}>
                  <AlertCircle size={36} style={{ color: 'var(--warning)', marginBottom: '12px' }} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>No Matches Computed</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px', maxWidth: '400px', margin: '0 auto 20px' }}>
                    You have not run the funding matchmaker for this concept yet. Tap the button above to begin.
                  </p>
                </div>
              )}

              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>Searching directories...</div>
              ) : matches.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  {/* Tabs toggle */}
                  <div style={{
                    display: 'flex',
                    gap: '8px',
                    backgroundColor: 'rgba(10, 7, 20, 0.4)',
                    padding: '6px',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color)',
                    width: 'fit-content'
                  }}>
                    <button
                      onClick={() => setActiveType('investor')}
                      style={{
                        backgroundColor: activeType === 'investor' ? 'var(--primary)' : 'transparent',
                        border: 'none',
                        borderRadius: '6px',
                        color: '#F8FAFC',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        padding: '8px 16px',
                        transition: 'all 0.2s'
                      }}
                    >
                      Venture Capitalists
                    </button>
                    <button
                      onClick={() => setActiveType('scheme')}
                      style={{
                        backgroundColor: activeType === 'scheme' ? 'var(--primary)' : 'transparent',
                        border: 'none',
                        borderRadius: '6px',
                        color: '#F8FAFC',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        padding: '8px 16px',
                        transition: 'all 0.2s'
                      }}
                    >
                      Government Grants
                    </button>
                    <button
                      onClick={() => setActiveType('incubator')}
                      style={{
                        backgroundColor: activeType === 'incubator' ? 'var(--primary)' : 'transparent',
                        border: 'none',
                        borderRadius: '6px',
                        color: '#F8FAFC',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        padding: '8px 16px',
                        transition: 'all 0.2s'
                      }}
                    >
                      Incubators & Accelerators
                    </button>
                  </div>

                  {/* Matches list */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {filteredMatches.length > 0 ? (
                      filteredMatches.map((m) => {
                        const details = m.investor || m.scheme || m.incubator;
                        const name = details?.company || details?.title || details?.name || 'Opportunity';
                        const desc = details?.description || '';
                        const extra = details?.website || details?.agency || details?.location || '';
                        const limit = details?.fundingAmount ? `$${details.fundingAmount.toLocaleString()}` : details?.maxInvestment ? `$${details.minInvestment.toLocaleString()} - $${details.maxInvestment.toLocaleString()}` : '';

                        return (
                          <div key={m._id} className="glass-card animate-fade" style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr auto',
                            gap: '24px',
                            alignItems: 'center',
                            borderLeft: m.matchScore >= 85 ? '4px solid var(--success)' : m.matchScore >= 70 ? '4px solid var(--primary)' : '1px solid var(--glass-border)'
                          }}>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{name}</h3>
                                
                                <div style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '0.75rem',
                                  padding: '2px 8px',
                                  backgroundColor: m.matchScore >= 85 ? 'var(--success-glow)' : 'var(--primary-glow)',
                                  color: m.matchScore >= 85 ? 'var(--success)' : 'var(--primary)',
                                  borderRadius: '99px',
                                  fontWeight: 700
                                }}>
                                  <Award size={12} />
                                  {m.matchScore}% Match
                                </div>
                                
                                {m.status !== 'Unsaved' && (
                                  <span className={`badge ${m.status === 'Applied' ? 'badge-success' : 'badge-primary'}`}>
                                    {m.status}
                                  </span>
                                )}
                              </div>

                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5 }}>{desc}</p>
                              
                              <div style={{
                                display: 'flex',
                                gap: '16px',
                                fontSize: '0.75rem',
                                color: 'var(--text-secondary)',
                                opacity: 0.7,
                                marginTop: '4px'
                              }}>
                                {extra && <span>Focus/Agency/Location: <strong>{extra}</strong></span>}
                                {limit && <span>Capital Size: <strong>{limit}</strong></span>}
                              </div>

                              {/* Dynamic AI Explanation */}
                              <div style={{
                                backgroundColor: 'rgba(10, 7, 20, 0.4)',
                                padding: '12px',
                                borderRadius: '8px',
                                fontSize: '0.8rem',
                                color: 'var(--text-secondary)',
                                marginTop: '8px',
                                lineHeight: 1.4,
                                border: '1px dashed var(--border-color)'
                              }}>
                                <span style={{ color: 'var(--primary)', fontWeight: 600, display: 'block', marginBottom: '2px' }}>AI Match Assessment:</span>
                                "{m.explanation}"
                              </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '150px' }}>
                              <button
                                onClick={() => handleUpdateStatus(m._id, m.status === 'Saved' ? 'Unsaved' : 'Saved')}
                                className="btn btn-secondary"
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '6px',
                                  fontSize: '0.8rem',
                                  padding: '8px 12px'
                                }}
                              >
                                <Bookmark size={14} style={{ fill: m.status === 'Saved' ? 'var(--text-primary)' : 'none' }} />
                                {m.status === 'Saved' ? 'Unsave Match' : 'Bookmark'}
                              </button>
                              
                              <button
                                onClick={() => handleUpdateStatus(m._id, m.status === 'Applied' ? 'Unsaved' : 'Applied')}
                                className="btn btn-primary"
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '6px',
                                  fontSize: '0.8rem',
                                  padding: '8px 12px'
                                }}
                              >
                                <CheckCircle size={14} />
                                {m.status === 'Applied' ? 'Withdraw Apply' : 'Apply Now'}
                              </button>
                            </div>

                          </div>
                        );
                      })
                    ) : (
                      <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        No matched items found in this category.
                      </div>
                    )}
                  </div>

                </div>
              )}

            </>
          )}

        </div>
      </main>

      <style>{`
        .spin {
          animation: spinner 1s linear infinite;
        }
        @keyframes spinner {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default FundingMatches;
