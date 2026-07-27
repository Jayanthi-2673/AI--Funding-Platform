import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import Sidebar from '../../components/Sidebar/Sidebar';
import Navbar from '../../components/Navbar/Navbar';
import { AlertCircle, ShieldAlert, Sparkles, TrendingUp, CheckCircle, AlertTriangle, ArrowLeft } from 'lucide-react';

const SWOT = () => {
  const navigate = useNavigate();
  const activeStartupId = localStorage.getItem('activeStartupId');

  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSWOT = async () => {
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
        setError('No SWOT report found. Please generate an AI Evaluation report first.');
      } finally {
        setLoading(false);
      }
    };
    fetchSWOT();
  }, [activeStartupId]);

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <main className="main-content">
        <Navbar title="AI SWOT Analysis" />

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
                Please select or submit a startup idea from the main dashboard to view SWOT reports.
              </p>
              <Link to="/startup/dashboard" className="btn btn-primary">Go to Dashboard</Link>
            </div>
          ) : (
            <>
              {/* Header explanation block */}
              <div className="glass-card" style={{
                background: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(236,72,153,0.05) 100%)'
              }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                  <Sparkles size={20} style={{ color: 'var(--primary)' }} />
                  SWOT Vulnerability Review
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
                  Weighs internal corporate competencies against external market trends, copycat competition risks, and venture capital movements.
                </p>
              </div>

              {error && (
                <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px', border: '1px dashed var(--border-color)' }}>
                  <AlertCircle size={36} style={{ color: 'var(--warning)', marginBottom: '12px' }} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>SWOT Analysis Unavailable</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '400px', margin: '0 auto 20px' }}>
                    You have not generated an AI evaluation for this concept yet. Please run evaluation first.
                  </p>
                  <Link to="/startup/evaluation" className="btn btn-primary">Run Evaluation Engine</Link>
                </div>
              )}

              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>Loading matrix...</div>
              ) : evaluation && evaluation.swot && (
                /* SWOT Grid Quadrants */
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '24px',
                  marginTop: '12px'
                }}>
                  
                  {/* Strengths Quadrant */}
                  <div className="glass-card" style={{
                    borderLeft: '4px solid var(--success)',
                    backgroundColor: 'var(--success-glow)'
                  }}>
                    <h3 style={{
                      color: 'var(--success)',
                      fontSize: '1.1rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '16px'
                    }}>
                      <CheckCircle size={18} />
                      Strengths (Internal)
                    </h3>
                    <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {evaluation.swot.strengths.map((str, idx) => (
                        <li key={idx} style={{ lineHeight: 1.5 }}>{str}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Weaknesses Quadrant */}
                  <div className="glass-card" style={{
                    borderLeft: '4px solid var(--warning)',
                    backgroundColor: 'var(--warning-glow)'
                  }}>
                    <h3 style={{
                      color: 'var(--warning)',
                      fontSize: '1.1rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '16px'
                    }}>
                      <AlertTriangle size={18} />
                      Weaknesses (Internal)
                    </h3>
                    <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {evaluation.swot.weaknesses.map((weak, idx) => (
                        <li key={idx} style={{ lineHeight: 1.5 }}>{weak}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Opportunities Quadrant */}
                  <div className="glass-card" style={{
                    borderLeft: '4px solid var(--primary)',
                    backgroundColor: 'var(--primary-glow)'
                  }}>
                    <h3 style={{
                      color: 'var(--primary)',
                      fontSize: '1.1rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '16px'
                    }}>
                      <TrendingUp size={18} />
                      Opportunities (External)
                    </h3>
                    <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {evaluation.swot.opportunities.map((opp, idx) => (
                        <li key={idx} style={{ lineHeight: 1.5 }}>{opp}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Threats Quadrant */}
                  <div className="glass-card" style={{
                    borderLeft: '4px solid var(--danger)',
                    backgroundColor: 'var(--danger-glow)'
                  }}>
                    <h3 style={{
                      color: 'var(--danger)',
                      fontSize: '1.1rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '16px'
                    }}>
                      <ShieldAlert size={18} />
                      Threats (External)
                    </h3>
                    <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {evaluation.swot.threats.map((thr, idx) => (
                        <li key={idx} style={{ lineHeight: 1.5 }}>{thr}</li>
                      ))}
                    </ul>
                  </div>

                </div>
              )}
            </>
          )}

        </div>
      </main>
    </div>
  );
};

export default SWOT;
