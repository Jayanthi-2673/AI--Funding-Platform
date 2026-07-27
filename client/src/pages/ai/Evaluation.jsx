import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import Sidebar from '../../components/Sidebar/Sidebar';
import Navbar from '../../components/Navbar/Navbar';
import { AlertTriangle, Award, ShieldAlert, Sparkles, RefreshCw, ArrowLeft } from 'lucide-react';

const Evaluation = () => {
  const navigate = useNavigate();
  const activeStartupId = localStorage.getItem('activeStartupId');

  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState('');

  const fetchEvaluation = async () => {
    if (!activeStartupId) {
      setLoading(false);
      return;
    }
    try {
      setError('');
      const res = await API.get(`/startup/evaluation?startupId=${activeStartupId}`);
      if (res.data.success) {
        setEvaluation(res.data.evaluation);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'No AI Evaluation Report generated yet.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvaluation();
  }, [activeStartupId]);

  const handleEvaluate = async () => {
    if (!activeStartupId) return;
    setEvaluating(true);
    setError('');
    try {
      const res = await API.post('/startup/evaluate', { startupId: activeStartupId });
      if (res.data.success) {
        setEvaluation(res.data.evaluation);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'AI Evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  // Helper component to render progress bars
  const ScoreBar = ({ label, score }) => (
    <div style={{ marginBottom: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '6px' }}>
        <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{score}%</span>
      </div>
      <div style={{ height: '8px', backgroundColor: 'var(--bg-primary)', borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${score}%`,
          background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
          borderRadius: '4px',
          boxShadow: '0 0 10px var(--primary-glow)'
        }} />
      </div>
    </div>
  );

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <main className="main-content">
        <Navbar title="AI Evaluation Engine" />

        <div className="animate-slide-up" style={{ maxWidth: '1000px', margin: '24px auto 0', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Back navigation */}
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
            /* Warning block if no startup active */
            <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
              <AlertTriangle size={36} style={{ color: 'var(--warning)', marginBottom: '12px' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>No Concept Selected</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px', maxWidth: '400px', margin: '0 auto 20px' }}>
                Please select or submit a startup idea from the main dashboard to run evaluations.
              </p>
              <Link to="/startup/dashboard" className="btn btn-primary">Go to Dashboard</Link>
            </div>
          ) : (
            <>
              {/* Header card */}
              <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                    <Sparkles size={20} style={{ color: 'var(--primary)' }} />
                    Gemini Venture Analyst Review
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
                    Runs predictive deep-learning analysis on submitted problem sheets and revenue structures.
                  </p>
                </div>
                
                <button
                  onClick={handleEvaluate}
                  disabled={evaluating}
                  className="btn btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <RefreshCw size={16} className={evaluating ? 'spin' : ''} />
                  {evaluating ? 'Analyzing Model...' : evaluation ? 'Recalculate AI Report' : 'Generate AI Evaluation'}
                </button>
              </div>

              {error && !evaluation && (
                <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px', border: '1px dashed var(--border-color)' }}>
                  <AlertTriangle size={36} style={{ color: 'var(--warning)', marginBottom: '12px' }} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>Evaluation Pending</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px', maxWidth: '400px', margin: '0 auto 20px' }}>
                    You have not generated an AI review for this concept yet. Tap the button above to begin.
                  </p>
                </div>
              )}

              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>Loading report details...</div>
              ) : evaluation && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  
                  {/* Left Column: Scores & VC synthesis */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    
                    {/* Scores block */}
                    <div className="glass-card">
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Award size={18} style={{ color: 'var(--primary)' }} />
                        Readiness Breakdown
                      </h3>

                      <div style={{ display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '24px', backgroundColor: 'rgba(10, 7, 20, 0.4)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                        <div style={{
                          width: '80px',
                          height: '80px',
                          borderRadius: '50%',
                          background: 'radial-gradient(circle, var(--primary) 0%, var(--secondary) 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.6rem',
                          fontWeight: 800,
                          color: '#fff',
                          boxShadow: '0 0 15px var(--primary-glow)'
                        }}>
                          {evaluation.scores?.overall}%
                        </div>
                        <div>
                          <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>Overall Fit Score</div>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', opacity: 0.8, marginTop: '2px' }}>Weighted aggregate of market viability, IP protection, and financial returns.</p>
                        </div>
                      </div>

                      <ScoreBar label="Funding Readiness" score={evaluation.scores?.fundingReadiness} />
                      <ScoreBar label="Innovation Potential" score={evaluation.scores?.innovation} />
                      <ScoreBar label="Market Size & Reach" score={evaluation.scores?.market} />
                      <ScoreBar label="Business Model Scalability" score={evaluation.scores?.businessModel} />
                    </div>

                    {/* Feedback block */}
                    <div className="glass-card">
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)' }}>Venture Capitalist Synthesis</h3>
                      <div style={{
                        fontSize: '0.9rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.6,
                        whiteSpace: 'pre-line'
                      }}>
                        {evaluation.feedback}
                      </div>
                    </div>

                  </div>

                  {/* Right Column: Risks */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    
                    <div className="glass-card" style={{ border: '1px solid var(--danger-glow)' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ShieldAlert size={18} />
                        Risk Matrix Factors
                      </h3>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {evaluation.risks && evaluation.risks.length > 0 ? (
                          evaluation.risks.map((risk, index) => (
                            <div key={index} style={{
                              display: 'flex',
                              gap: '12px',
                              alignItems: 'flex-start',
                              backgroundColor: 'var(--danger-glow)',
                              padding: '12px',
                              borderRadius: '10px',
                              border: '1px solid rgba(239, 68, 68, 0.2)'
                            }}>
                              <span style={{
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                backgroundColor: 'rgba(239, 68, 68, 0.2)',
                                color: 'var(--danger)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyCenter: 'center',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                flexShrink: 0,
                                textAlign: 'center',
                                lineHeight: '20px'
                              }}>
                                {index + 1}
                              </span>
                              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{risk}</span>
                            </div>
                          ))
                        ) : (
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No significant early-stage risk flags found.</p>
                        )}
                      </div>
                    </div>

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

export default Evaluation;
