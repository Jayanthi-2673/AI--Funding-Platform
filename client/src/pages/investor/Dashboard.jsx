import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import Sidebar from '../../components/Sidebar/Sidebar';
import Navbar from '../../components/Navbar/Navbar';
import { Search, Filter, Award, BookOpen, User, X, Sparkles, Building, Presentation } from 'lucide-react';

const InvestorDashboard = () => {
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [selectedStage, setSelectedStage] = useState('All');
  const [minScore, setMinScore] = useState(0);

  // Detail Modal states
  const [selectedStartupId, setSelectedStartupId] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchStartups = async () => {
    try {
      setLoading(true);
      const res = await API.get('/investor/startups');
      if (res.data.success) {
        setStartups(res.data.startups);
      }
    } catch (err) {
      setError('Failed to fetch startups feed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStartups();
  }, []);

  const handleOpenDetails = async (id) => {
    setSelectedStartupId(id);
    setDetailsLoading(true);
    setDetails(null);
    try {
      const res = await API.get(`/investor/startups/${id}`);
      if (res.data.success) {
        setDetails(res.data);
      }
    } catch (err) {
      console.error('Error fetching details', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  // Filter list
  const filteredStartups = startups.filter(s => {
    const matchesSearch = s.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.tagline.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesIndustry = selectedIndustry === 'All' || s.industry === selectedIndustry;
    const matchesStage = selectedStage === 'All' || s.stage === selectedStage;
    
    const overallScore = s.evaluation?.scores?.overall || 0;
    const matchesScore = overallScore >= Number(minScore);

    return matchesSearch && matchesIndustry && matchesStage && matchesScore;
  });

  // Extract unique industries for filtering
  const industries = ['All', ...new Set(startups.map(s => s.industry))];
  const stages = ['All', 'Ideation', 'Prototype', 'Minimum Viable Product', 'Early Traction', 'Scaling'];

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <main className="main-content">
        <Navbar title="Investor Dealflow" />

        <div className="animate-slide-up" style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Header thesis */}
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>AI Rank & Dealflow Feed</h2>
              <p style={{ color: '#94A3B8', fontSize: '0.85rem', marginTop: '4px' }}>
                Review evaluated startups sorted by Gemini AI readiness indexes.
              </p>
            </div>
          </div>

          {/* Filtering bar */}
          <div className="glass-card" style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr 1fr',
            gap: '16px',
            alignItems: 'end',
            padding: '16px 20px'
          }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Search Companies</label>
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748B' }} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Type name, tagline..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ paddingLeft: '38px', width: '100%' }}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Sector</label>
              <select
                className="form-input"
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                style={{ width: '100%', height: '42px', backgroundColor: '#0F172A' }}
              >
                {industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Stage Focus</label>
              <select
                className="form-input"
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value)}
                style={{ width: '100%', height: '42px', backgroundColor: '#0F172A' }}
              >
                {stages.map(st => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Min Overall Score ({minScore}%)</label>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={minScore}
                onChange={(e) => setMinScore(e.target.value)}
                style={{ width: '100%', height: '36px', accentColor: '#2563EB' }}
              />
            </div>
          </div>

          {/* Dealflow feed table */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748B' }}>Loading dealflow...</div>
          ) : filteredStartups.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748B' }}>No matching startups found.</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
              {filteredStartups.map((s) => (
                <div key={s._id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{s.companyName}</h3>
                      <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{s.industry}</span>
                    </div>
                    {s.evaluation ? (
                      <div style={{
                        width: '45px',
                        height: '45px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(37,99,235,0.1)',
                        border: '2px solid #2563EB',
                        color: '#2563EB',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.95rem',
                        fontWeight: 700,
                        boxShadow: '0 0 10px rgba(37,99,235,0.2)'
                      }}>
                        {s.evaluation.scores?.overall}%
                      </div>
                    ) : (
                      <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>Unevaluated</span>
                    )}
                  </div>

                  <p style={{ color: '#94A3B8', fontSize: '0.85rem', lineHeight: 1.4, height: '40px', overflow: 'hidden' }}>{s.tagline}</p>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748B', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                    <span>Stage: <strong style={{ color: '#F8FAFC' }}>{s.stage}</strong></span>
                    <span>Goal: <strong style={{ color: '#F8FAFC' }}>${s.fundingGoal.toLocaleString()}</strong></span>
                  </div>

                  <button
                    onClick={() => handleOpenDetails(s._id)}
                    className="btn btn-secondary"
                    style={{ width: '100%', fontSize: '0.8rem', padding: '8px', display: 'flex', justifyContent: 'center', gap: '6px' }}
                  >
                    <BookOpen size={14} />
                    View AI Evaluation
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Detailed Drawer Modal */}
          {selectedStartupId && (
            <div style={{
              position: 'fixed',
              right: 0,
              top: 0,
              width: '600px',
              height: '100vh',
              backgroundColor: '#1E293B',
              borderLeft: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
              zIndex: 150,
              padding: '32px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
              animation: 'slideIn 0.3s forwards'
            }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Startup Details</h3>
                <button
                  onClick={() => setSelectedStartupId(null)}
                  style={{ background: 'transparent', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
                >
                  <X size={24} />
                </button>
              </div>

              {detailsLoading ? (
                <div style={{ textAlign: 'center', color: '#64748B', margin: '40px 0' }}>Loading detailed metrics...</div>
              ) : details && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  {/* Basic Profiles card */}
                  <div>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#F8FAFC' }}>{details.startup?.companyName}</h2>
                    <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginTop: '4px', fontStyle: 'italic' }}>"{details.startup?.tagline}"</p>
                    
                    <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                      <span className="badge badge-success">{details.startup?.stage}</span>
                      <span className="badge badge-primary">{details.startup?.industry}</span>
                      <span className="badge badge-warning">${details.startup?.fundingGoal?.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Pitch description */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Description</div>
                    <p style={{ fontSize: '0.85rem', color: '#94A3B8', lineHeight: 1.5 }}>{details.startup?.description}</p>
                  </div>

                  {/* AI score block */}
                  {details.evaluation && (
                    <div style={{
                      backgroundColor: 'rgba(15,23,42,0.4)',
                      padding: '16px',
                      borderRadius: '12px',
                      border: '1px solid rgba(255,255,255,0.04)'
                    }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#A78BFA', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                        <Sparkles size={16} />
                        Venture Score: {details.evaluation.scores?.overall}%
                      </h4>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.8rem', color: '#94A3B8' }}>
                        <div>Readiness: <strong style={{ color: '#F8FAFC' }}>{details.evaluation.scores?.fundingReadiness}%</strong></div>
                        <div>Innovation: <strong style={{ color: '#F8FAFC' }}>{details.evaluation.scores?.innovation}%</strong></div>
                        <div>Market: <strong style={{ color: '#F8FAFC' }}>{details.evaluation.scores?.market}%</strong></div>
                        <div>Business Model: <strong style={{ color: '#F8FAFC' }}>{details.evaluation.scores?.businessModel}%</strong></div>
                      </div>

                      {/* SWOT Strengths summary */}
                      <div style={{ marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                        <div style={{ fontSize: '0.8rem', color: '#22C55E', fontWeight: 700, marginBottom: '6px' }}>Key Strengths:</div>
                        <ul style={{ paddingLeft: '16px', fontSize: '0.75rem', color: '#94A3B8', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {details.evaluation.swot?.strengths?.slice(0, 2).map((st, idx) => <li key={idx}>{st}</li>)}
                        </ul>
                      </div>

                      <div style={{ marginTop: '12px' }}>
                        <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 700 }}>AI Feedback Summary:</div>
                        <p style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '4px', lineHeight: 1.4 }}>{details.evaluation.feedback}</p>
                      </div>
                    </div>
                  )}

                  {/* Pitch deck slides (if any) */}
                  {details.proposal && details.proposal.pitchDeckSlides && (
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                        <Presentation size={16} style={{ color: '#2563EB' }} />
                        Pitch Deck Slides
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {details.proposal.pitchDeckSlides.map((slide, idx) => (
                          <div key={idx} style={{ padding: '10px', borderRadius: '8px', backgroundColor: 'rgba(15,23,42,0.2)', border: '1px solid rgba(255,255,255,0.02)' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#2563EB' }}>Slide: {slide.title}</div>
                            <ul style={{ paddingLeft: '14px', fontSize: '0.7rem', color: '#94A3B8', marginTop: '4px' }}>
                              {slide.content.slice(0, 2).map((c, cidx) => <li key={cidx}>{c}</li>)}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
          )}

        </div>
      </main>
      
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

export default InvestorDashboard;
