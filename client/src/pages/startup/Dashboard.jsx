import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import Sidebar from '../../components/Sidebar/Sidebar';
import Navbar from '../../components/Navbar/Navbar';
import { ArrowRight, CheckCircle2, AlertCircle, Award, Target, Plus, Edit2, Zap, FileText, Compass, BarChart3 } from 'lucide-react';

const StartupDashboard = () => {
  const navigate = useNavigate();
  const [startups, setStartups] = useState([]);
  const [activeStartup, setActiveStartup] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStartups = async (selectId = null) => {
    try {
      setLoading(true);
      const res = await API.get('/startup/me');
      if (res.data.success && res.data.startups) {
        const list = res.data.startups;
        setStartups(list);

        if (list.length > 0) {
          // Determine active startup: either specified selectId, or from localStorage, or default to first
          const savedId = selectId || localStorage.getItem('activeStartupId');
          const found = list.find(s => s._id === savedId) || list[0];
          setActiveStartup(found);
          localStorage.setItem('activeStartupId', found._id);
          
          // Fetch evaluation & proposal for active startup
          await fetchStartupSubData(found._id);
        } else {
          setActiveStartup(null);
          localStorage.removeItem('activeStartupId');
        }
      }
    } catch (err) {
      console.error('Error fetching startups:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStartupSubData = async (startupId) => {
    setEvaluation(null);
    setProposal(null);
    
    // Fetch evaluation
    try {
      const evalRes = await API.get(`/startup/evaluation?startupId=${startupId}`);
      if (evalRes.data.success) setEvaluation(evalRes.data.evaluation);
    } catch (e) {
      console.log('No evaluation for this startup');
    }

    // Fetch proposal
    try {
      const propRes = await API.get(`/startup/proposal?startupId=${startupId}`);
      if (propRes.data.success) setProposal(propRes.data.proposal);
    } catch (e) {
      console.log('No proposal for this startup');
    }
  };

  useEffect(() => {
    fetchStartups();
  }, []);

  const handleDownloadReport = () => {
    if (!evaluation || !activeStartup) return;

    const reportSections = [
      'Startup Funding Report',
      `Generated: ${new Date().toLocaleString()}`,
      '',
      `Company: ${activeStartup.companyName || 'N/A'}`,
      `Tagline: ${activeStartup.tagline || 'N/A'}`,
      `Industry: ${activeStartup.industry || 'N/A'}`,
      `Stage: ${activeStartup.stage || 'N/A'}`,
      `Funding Goal: $${(activeStartup.fundingGoal || 0).toLocaleString()}`,
      '',
      'AI Evaluation Summary',
      `Overall Score: ${evaluation.scores?.overall ?? 'N/A'}%`,
      `Innovation: ${evaluation.scores?.innovation ?? 'N/A'}%`,
      `Market Size: ${evaluation.scores?.market ?? 'N/A'}%`,
      `Business Model: ${evaluation.scores?.businessModel ?? 'N/A'}%`,
      `Funding Readiness: ${evaluation.scores?.fundingReadiness ?? 'N/A'}%`,
      '',
      `Feedback: ${evaluation.feedback || 'No feedback available.'}`,
      `Risks: ${evaluation.risks?.length ? evaluation.risks.join(' | ') : 'None listed.'}`,
      `SWOT Strengths: ${evaluation.swot?.strengths?.length ? evaluation.swot.strengths.join(' | ') : 'None listed.'}`,
      `SWOT Weaknesses: ${evaluation.swot?.weaknesses?.length ? evaluation.swot.weaknesses.join(' | ') : 'None listed.'}`,
      `SWOT Opportunities: ${evaluation.swot?.opportunities?.length ? evaluation.swot.opportunities.join(' | ') : 'None listed.'}`,
      `SWOT Threats: ${evaluation.swot?.threats?.length ? evaluation.swot.threats.join(' | ') : 'None listed.'}`,
      '',
      'Pitch Proposal Summary',
      `Executive Summary: ${proposal?.executiveSummary || 'Not generated yet.'}`,
      `Elevator Pitch: ${proposal?.elevatorPitch || 'Not generated yet.'}`
    ].join('\n');

    const blob = new Blob([reportSections], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    const fileName = `${(activeStartup.companyName || 'startup').toLowerCase().replace(/\s+/g, '-')}-funding-report.txt`;

    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleSelectStartup = async (id) => {
    localStorage.setItem('activeStartupId', id);
    const found = startups.find(s => s._id === id);
    setActiveStartup(found);
    await fetchStartupSubData(id);
  };

  const getReadinessSuggestions = (currentEvaluation) => {
    if (!currentEvaluation) return [];

    const score = currentEvaluation.scores || {};
    const weaknesses = currentEvaluation.swot?.weaknesses || [];
    const risks = currentEvaluation.risks || [];
    const feedback = currentEvaluation.feedback || '';
    const suggestions = [];

    if ((score.fundingReadiness ?? 0) < 75) {
      suggestions.push('Strengthen traction with pilots, early customer interviews, or signed letters of intent to improve investor confidence.');
    }

    if ((score.market ?? 0) < 75) {
      suggestions.push('Refine your target audience and quantify the addressable market with sharper customer segmentation.');
    }

    if ((score.businessModel ?? 0) < 75) {
      suggestions.push('Clarify pricing, unit economics, and your path to recurring revenue so the business model feels more bankable.');
    }

    if ((score.innovation ?? 0) < 75) {
      suggestions.push('Highlight what makes your solution meaningfully different from alternatives in the current market.');
    }

    if (weaknesses.length > 0) {
      suggestions.push(`Address the strongest weakness first: ${weaknesses[0]}`);
    }

    if (risks.length > 0) {
      suggestions.push(`Reduce exposure to a key risk by planning a clear mitigation path for: ${risks[0]}`);
    }

    if (feedback) {
      const sentences = feedback.split(/(?<=[.!?])\s+/).filter(Boolean);
      const actionSentence = sentences.find((sentence) => /recommend|validate|focus|improve|pilot|customer|revenue|strengthen/i.test(sentence));
      if (actionSentence) {
        suggestions.push(actionSentence.trim());
      }
    }

    return suggestions.slice(0, 4);
  };

  const readinessSuggestions = getReadinessSuggestions(evaluation);

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)', color: '#fff', alignItems: 'center', justifyContent: 'center' }}>
        <div>Loading Your Dashboard...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <main className="main-content">
        <Navbar title="Founder Dashboard" />

        <div className="animate-slide-up" style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Header row with Title and Add Idea CTA */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>Your Startup Concepts</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>Manage multiple ideas, generate pitch material, and match with global investors.</p>
            </div>
            
            <Link to="/startup/submit-idea" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Plus size={16} />
              Submit New Idea
            </Link>
          </div>

          {startups.length === 0 ? (
            /* Setup first Profile callout */
            <div className="glass-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
              <AlertCircle size={48} style={{ color: 'var(--warning)', marginBottom: '16px' }} />
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' }}>
                No Startup Concepts Submitted Yet
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', maxWidth: '450px', margin: '0 auto 24px' }}>
                Before using the AI evaluation engines or proposal generator tools, please submit details about your business concept.
              </p>
              <Link to="/startup/submit-idea" className="btn btn-primary">
                Submit Your First Idea
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <>
              {/* Concept Selector Switcher row */}
              <div style={{
                display: 'flex',
                gap: '12px',
                overflowX: 'auto',
                paddingBottom: '8px',
                borderBottom: '1px solid var(--border-color)'
              }}>
                {startups.map((s) => {
                  const isSelected = activeStartup?._id === s._id;
                  return (
                    <button
                      key={s._id}
                      onClick={() => handleSelectStartup(s._id)}
                      style={{
                        padding: '12px 20px',
                        borderRadius: '12px',
                        backgroundColor: isSelected ? 'var(--primary-glow)' : 'var(--bg-secondary)',
                        border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                        color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        transition: 'all 0.2s',
                        whiteSpace: 'nowrap',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        gap: '4px',
                        minWidth: '160px',
                        textAlign: 'left'
                      }}
                    >
                      <span style={{ fontSize: '0.95rem', color: isSelected ? 'var(--text-primary)' : 'var(--text-primary)' }}>{s.companyName}</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)', opacity: 0.8 }}>{s.industry}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Startup Details Panel */}
              {activeStartup && (
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
                  
                  {/* Left Column: Startup profile details & roadmap */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    
                    {/* Startup Profile Details */}
                    <div className="glass-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <div>
                          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {activeStartup.companyName}
                          </h2>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '2px' }}>{activeStartup.tagline}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span className="badge badge-success">{activeStartup.stage}</span>
                          <Link
                            to={`/startup/submit-idea?startupId=${activeStartup._id}`}
                            className="btn btn-secondary"
                            style={{ padding: '8px', borderRadius: '8px' }}
                            title="Edit Idea Details"
                          >
                            <Edit2 size={14} />
                          </Link>
                        </div>
                      </div>
                      
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr',
                        gap: '16px',
                        borderTop: '1px solid var(--border-color)',
                        paddingTop: '16px',
                        marginTop: '16px'
                      }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', opacity: 0.7, textTransform: 'uppercase', fontWeight: 700 }}>Sector</div>
                          <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px' }}>{activeStartup.industry}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', opacity: 0.7, textTransform: 'uppercase', fontWeight: 700 }}>Funding Goal</div>
                          <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px' }}>₹{activeStartup.fundingGoal?.toLocaleString()}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', opacity: 0.7, textTransform: 'uppercase', fontWeight: 700 }}>Team Size</div>
                          <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px' }}>{activeStartup.team?.length || 0} Members</div>
                        </div>
                      </div>
                    </div>

                    {/* Progress Checklist Roadmap */}
                    <div className="glass-card">
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-primary)' }}>Your Fundraising Pipeline</h3>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        
                        {/* Step 1: Submit Details */}
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                          <CheckCircle2 size={22} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
                          <div>
                            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>Submit business concept details</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Idea profile and monetization targets successfully uploaded.</div>
                          </div>
                        </div>

                        {/* Step 2: AI evaluation */}
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                          {evaluation ? (
                            <CheckCircle2 size={22} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
                          ) : (
                            <div style={{ width: '22px', height: '22px', borderRadius: '50%', border: '2px dashed var(--text-secondary)', display: 'flex', alignItems: 'center', justifySelf: 'center', flexShrink: 0, marginTop: '2px' }} />
                          )}
                          <div>
                            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                              Run AI Evaluation Engine
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                              {evaluation ? `Evaluated! Overall Score: ${evaluation.scores?.overall}%` : 'Compute your innovation score, customized SWOT matrices, and risk assessments.'}
                            </div>
                            {!evaluation && (
                              <Link to="/startup/evaluation" style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, display: 'block', marginTop: '6px' }}>
                                Begin evaluation now →
                              </Link>
                            )}
                          </div>
                        </div>

                        {/* Step 3: SWOT Analysis */}
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                          {evaluation ? (
                            <CheckCircle2 size={22} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
                          ) : (
                            <div style={{ width: '22px', height: '22px', borderRadius: '50%', border: '2px dashed var(--text-secondary)', display: 'flex', alignItems: 'center', justifySelf: 'center', flexShrink: 0, marginTop: '2px' }} />
                          )}
                          <div>
                            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>Review SWOT matrix</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                              {evaluation ? 'SWOT quadrant elements compiled successfully.' : 'Inspect strengths, weaknesses, and potential threats in depth.'}
                            </div>
                            {evaluation && (
                              <Link to="/startup/swot" style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, display: 'block', marginTop: '6px' }}>
                                View SWOT analysis →
                              </Link>
                            )}
                          </div>
                        </div>

                        {/* Step 4: Pitch Deck */}
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                          {proposal ? (
                            <CheckCircle2 size={22} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
                          ) : (
                            <div style={{ width: '22px', height: '22px', borderRadius: '50%', border: '2px dashed var(--text-secondary)', display: 'flex', alignItems: 'center', justifySelf: 'center', flexShrink: 0, marginTop: '2px' }} />
                          )}
                          <div>
                            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>Build investor pitch deck</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                              {proposal ? 'Pitches and slide decks generated!' : 'Automatically structure pitch deck scripts and elevator copy.'}
                            </div>
                            {!proposal && (
                              <Link to="/startup/proposal-builder" style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, display: 'block', marginTop: '6px' }}>
                                Optimize pitch deck →
                              </Link>
                            )}
                          </div>
                        </div>

                        {/* Step 5: Matches */}
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                          <div style={{ width: '22px', height: '22px', borderRadius: '50%', border: '2px dashed var(--text-secondary)', display: 'flex', alignItems: 'center', justifySelf: 'center', flexShrink: 0, marginTop: '2px' }} />
                          <div>
                            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>Match with venture capitalists & grants</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Connect with matching seed funds or government grant opportunities.</div>
                            <Link to="/startup/matches" style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, display: 'block', marginTop: '6px' }}>
                              Find opportunities →
                            </Link>
                          </div>
                        </div>

                      </div>
                    </div>

                  </div>

                  {/* Right Column: AI evaluation summaries (if generated) */}
                  <div>
                    {evaluation ? (
                      <div className="glass-card" style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        border: '1px solid var(--border-focus)'
                      }}>
                        <Award size={40} style={{ color: 'var(--primary)', marginBottom: '12px' }} />
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)' }}>AI Readiness Score</h3>
                        
                        {/* Overall score radial circle */}
                        <div style={{
                          width: '120px',
                          height: '120px',
                          borderRadius: '50%',
                          border: '8px solid rgba(255,255,255,0.03)',
                          borderTop: '8px solid var(--primary)',
                          borderRight: '8px solid var(--primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '2rem',
                          fontWeight: 800,
                          color: 'var(--text-primary)',
                          marginBottom: '16px',
                          boxShadow: '0 0 20px rgba(139, 92, 246, 0.2)'
                        }}>
                          {evaluation.scores?.overall}%
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', textAlign: 'left', marginTop: '12px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Innovation:</span>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{evaluation.scores?.innovation}%</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Market Size:</span>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{evaluation.scores?.market}%</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Business Model:</span>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{evaluation.scores?.businessModel}%</span>
                          </div>
                        </div>

                        <div style={{ width: '100%', marginTop: '20px', textAlign: 'left' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                            <Target size={16} style={{ color: 'var(--primary)' }} />
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>Suggestions to boost market readiness</h4>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {readinessSuggestions.length > 0 ? readinessSuggestions.map((suggestion, index) => (
                              <div key={index} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', backgroundColor: 'rgba(255,255,255,0.04)', padding: '10px 12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                                <CheckCircle2 size={16} style={{ color: 'var(--primary)', marginTop: '2px', flexShrink: 0 }} />
                                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{suggestion}</span>
                              </div>
                            )) : (
                              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Generate an evaluation to receive tailored next steps for your market readiness plan.</p>
                            )}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px', width: '100%', marginTop: '24px' }}>
                          <button
                            type="button"
                            onClick={handleDownloadReport}
                            className="btn btn-secondary"
                            style={{ flex: 1, fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                          >
                            <FileText size={14} />
                            Download Report
                          </button>
                          <Link to="/startup/evaluation" className="btn btn-secondary" style={{ flex: 1, fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            View Full AI Report
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <div className="glass-card" style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        padding: '36px 16px'
                      }}>
                        <Zap size={36} style={{ color: 'var(--primary)', marginBottom: '12px' }} />
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>AI Review Pending</h3>
                        <p style={{ color: 'var(--text-secondary)', opacity: 0.8, fontSize: '0.8rem', marginBottom: '16px' }}>
                          Submit your business metrics to trigger Gemini evaluations.
                        </p>
                        <Link to="/startup/evaluation" className="btn btn-primary" style={{ width: '100%', fontSize: '0.85rem' }}>
                          Generate AI Report
                        </Link>
                      </div>
                    )}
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

export default StartupDashboard;
