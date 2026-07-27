import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import Sidebar from '../../components/Sidebar/Sidebar';
import Navbar from '../../components/Navbar/Navbar';
import { AlertCircle, FileText, Sparkles, RefreshCw, Copy, Check, Presentation, ArrowLeft } from 'lucide-react';

const ProposalImprover = () => {
  const navigate = useNavigate();
  const activeStartupId = localStorage.getItem('activeStartupId');

  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [improving, setImproving] = useState(false);
  const [error, setError] = useState('');
  
  // Tab states
  const [activeTab, setActiveTab] = useState('pitch'); // 'pitch', 'summary', 'deck'
  const [copied, setCopied] = useState(false);

  const fetchProposal = async () => {
    if (!activeStartupId) {
      setLoading(false);
      return;
    }
    try {
      setError('');
      const res = await API.get(`/startup/proposal?startupId=${activeStartupId}`);
      if (res.data.success) {
        setProposal(res.data.proposal);
      }
    } catch (err) {
      setError('No optimized pitch content generated yet.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProposal();
  }, [activeStartupId]);

  const handleImprove = async () => {
    if (!activeStartupId) return;
    setImproving(true);
    setError('');
    try {
      const res = await API.post('/startup/proposal/enhance', { startupId: activeStartupId });
      if (res.data.success) {
        setProposal(res.data.proposal);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Pitch generation failed.');
    } finally {
      setImproving(false);
    }
  };

  const handleCopyPitch = () => {
    if (proposal?.elevatorPitch) {
      navigator.clipboard.writeText(proposal.elevatorPitch);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <main className="main-content">
        <Navbar title="AI Proposal & Pitch Builder" />

        <div className="animate-slide-up" style={{ maxWidth: '1000px', margin: '24px auto 0', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Back button navigation */}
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
                Please select or submit a startup idea from the main dashboard to optimize proposals.
              </p>
              <Link to="/startup/dashboard" className="btn btn-primary">Go to Dashboard</Link>
            </div>
          ) : (
            <>
              {/* Controls Header */}
              <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                    <Sparkles size={20} style={{ color: 'var(--primary)' }} />
                    Investor Pitch Optimizer
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
                    Transforms your raw business description into professional venture capital copy and structured presentation scripts.
                  </p>
                </div>
                
                <button
                  onClick={handleImprove}
                  disabled={improving}
                  className="btn btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <RefreshCw size={16} className={improving ? 'spin' : ''} />
                  {improving ? 'Drafting copy...' : proposal ? 'Re-optimize Pitches' : 'Generate Pitches'}
                </button>
              </div>

              {error && !proposal && (
                <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px', border: '1px dashed var(--border-color)' }}>
                  <AlertCircle size={36} style={{ color: 'var(--warning)', marginBottom: '12px' }} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>No Pitch Materials Found</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px', maxWidth: '400px', margin: '0 auto 20px' }}>
                    You have not run the AI pitch builder yet. Click the button above to generate pitches and slide deck outlines.
                  </p>
                </div>
              )}

              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>Structuring copy...</div>
              ) : proposal && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  {/* Tab Toggles */}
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
                      onClick={() => setActiveTab('pitch')}
                      style={{
                        backgroundColor: activeTab === 'pitch' ? 'var(--primary)' : 'transparent',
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
                      Elevator Pitch
                    </button>
                    <button
                      onClick={() => setActiveTab('summary')}
                      style={{
                        backgroundColor: activeTab === 'summary' ? 'var(--primary)' : 'transparent',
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
                      Executive Summary
                    </button>
                    <button
                      onClick={() => setActiveTab('deck')}
                      style={{
                        backgroundColor: activeTab === 'deck' ? 'var(--primary)' : 'transparent',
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
                      Slide Deck Outline
                    </button>
                  </div>

                  {/* Tab Contents: Pitch */}
                  {activeTab === 'pitch' && (
                    <div className="glass-card animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>30-Second Elevator Pitch</h3>
                        <button
                          onClick={handleCopyPitch}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          {copied ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                          {copied ? 'Copied!' : 'Copy to Clipboard'}
                        </button>
                      </div>
                      <div style={{
                        fontSize: '1.15rem',
                        color: 'var(--text-primary)',
                        lineHeight: 1.7,
                        fontStyle: 'italic',
                        padding: '24px',
                        backgroundColor: 'rgba(10, 7, 20, 0.4)',
                        borderRadius: '12px',
                        borderLeft: '4px solid var(--secondary)',
                        borderTop: '1px solid var(--border-color)',
                        borderBottom: '1px solid var(--border-color)',
                        borderRight: '1px solid var(--border-color)'
                      }}>
                        "{proposal.elevatorPitch}"
                      </div>
                    </div>
                  )}

                  {/* Tab Contents: Summary */}
                  {activeTab === 'summary' && (
                    <div className="glass-card animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', color: 'var(--text-primary)' }}>
                        Investor Executive Summary
                      </h3>
                      <div style={{
                        fontSize: '0.95rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.65,
                        whiteSpace: 'pre-line'
                      }}>
                        {proposal.executiveSummary}
                      </div>
                    </div>
                  )}

                  {/* Tab Contents: Slides */}
                  {activeTab === 'deck' && (
                    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                        <Presentation size={20} style={{ color: 'var(--secondary)' }} />
                        Generated Slide Outlines
                      </h3>
                      
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '20px'
                      }}>
                        {proposal.pitchDeckSlides && proposal.pitchDeckSlides.length > 0 ? (
                          proposal.pitchDeckSlides.map((slide, index) => (
                            <div key={index} className="glass-card" style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '12px',
                              borderTop: '3px solid var(--primary)'
                            }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', opacity: 0.8, fontWeight: 700 }}>SLIDE {slide.slideNumber || index + 1}</span>
                              </div>
                              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{slide.title}</h4>
                              <ul style={{
                                paddingLeft: '16px',
                                fontSize: '0.8rem',
                                color: 'var(--text-secondary)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px',
                                lineHeight: 1.4
                              }}>
                                {slide.content.map((pt, pIdx) => (
                                  <li key={pIdx}>{pt}</li>
                                ))}
                              </ul>
                            </div>
                          ))
                        ) : (
                          <p style={{ color: 'var(--text-secondary)' }}>No slides compiled.</p>
                        )}
                      </div>
                    </div>
                  )}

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

export default ProposalImprover;
