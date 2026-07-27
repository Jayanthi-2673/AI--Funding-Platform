import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import API from '../../services/api';
import Sidebar from '../../components/Sidebar/Sidebar';
import Navbar from '../../components/Navbar/Navbar';
import { Save, Plus, Trash2, CheckCircle2, ArrowLeft } from 'lucide-react';

const IdeaSubmission = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const startupId = searchParams.get('startupId'); // Checks if we are editing an idea

  const [companyName, setCompanyName] = useState('');
  const [tagline, setTagline] = useState('');
  const [industry, setIndustry] = useState('Artificial Intelligence');
  const [stage, setStage] = useState('Ideation');
  const [fundingGoal, setFundingGoal] = useState(100000);
  const [description, setDescription] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [marketSize, setMarketSize] = useState('');
  const [businessModel, setBusinessModel] = useState('');
  
  // Team members
  const [team, setTeam] = useState([{ name: '', role: '', experience: '' }]);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Fetch startup if we are in Edit mode
  useEffect(() => {
    const fetchStartupDetails = async () => {
      if (!startupId) return;
      try {
        const res = await API.get('/startup/me');
        if (res.data.success && res.data.startups) {
          const matched = res.data.startups.find(s => s._id === startupId);
          if (matched) {
            setCompanyName(matched.companyName || '');
            setTagline(matched.tagline || '');
            setIndustry(matched.industry || 'Artificial Intelligence');
            setStage(matched.stage || 'Ideation');
            setFundingGoal(matched.fundingGoal || 100000);
            setDescription(matched.description || '');
            setProblem(matched.problem || '');
            setSolution(matched.solution || '');
            setMarketSize(matched.marketSize || '');
            setBusinessModel(matched.businessModel || '');
            if (matched.team && matched.team.length > 0) {
              setTeam(matched.team);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load startup details:', err);
      }
    };
    fetchStartupDetails();
  }, [startupId]);

  const handleAddTeamMember = () => {
    setTeam([...team, { name: '', role: '', experience: '' }]);
  };

  const handleRemoveTeamMember = (index) => {
    const newTeam = [...team];
    newTeam.splice(index, 1);
    setTeam(newTeam);
  };

  const handleTeamMemberChange = (index, field, value) => {
    const newTeam = [...team];
    newTeam[index][field] = value;
    setTeam(newTeam);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError('');

    // Filter empty team members
    const cleanTeam = team.filter(member => member.name.trim() !== '' && member.role.trim() !== '');

    const payload = {
      companyName,
      tagline,
      industry,
      stage,
      fundingGoal: Number(fundingGoal),
      description,
      problem,
      solution,
      marketSize,
      businessModel,
      team: cleanTeam
    };

    // If we are editing, append the ID to update instead of create
    if (startupId) {
      payload.id = startupId;
    }

    try {
      const res = await API.post('/startup', payload);
      if (res.data.success) {
        setSuccess(true);
        // Set the active startup ID in local storage to this one
        localStorage.setItem('activeStartupId', res.data.startup._id);
        
        setTimeout(() => {
          navigate('/startup/dashboard');
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to save startup details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <main className="main-content">
        <Navbar title={startupId ? "Edit Startup Concept" : "Submit Startup Details"} />

        <div style={{ maxWidth: '800px', margin: '24px auto 0' }} className="animate-slide-up">
          
          {/* Back to Dashboard bar */}
          <div style={{ marginBottom: '16px' }}>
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

          {/* Notifications */}
          {success && (
            <div style={{
              backgroundColor: 'var(--success-glow)',
              border: '1px solid var(--success)',
              borderRadius: '12px',
              padding: '16px',
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '24px'
            }}>
              <CheckCircle2 size={24} />
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem' }}>Concept Saved Successfully!</strong>
                <span style={{ fontSize: '0.85rem' }}>Redirecting to dashboard...</span>
              </div>
            </div>
          )}

          {error && (
            <div style={{
              backgroundColor: 'var(--danger-glow)',
              border: '1px solid var(--danger)',
              borderRadius: '12px',
              padding: '16px',
              color: 'var(--danger)',
              marginBottom: '24px',
              fontSize: '0.9rem'
            }}>
              {error}
            </div>
          )}

          {/* Form wrapper */}
          <form onSubmit={handleSubmit} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', color: 'var(--text-primary)' }}>
              Core Information
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label">Startup/Company Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Apex AgriTech"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">One-Line Tagline</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. AI-driven financial planning"
                  required
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label">Industry Sector</label>
                <select
                  className="form-input"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  style={{ backgroundColor: 'var(--bg-primary)' }}
                >
                  <option value="Artificial Intelligence">Artificial Intelligence</option>
                  <option value="SaaS">SaaS</option>
                  <option value="Fintech">Fintech</option>
                  <option value="Cleantech">Cleantech</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Biotech">Biotech</option>
                  <option value="Software">General Software</option>
                  <option value="Sustainability">Sustainability</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Development Stage</label>
                <select
                  className="form-input"
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  style={{ backgroundColor: 'var(--bg-primary)' }}
                >
                  <option value="Ideation">Ideation</option>
                  <option value="Prototype">Prototype</option>
                  <option value="Minimum Viable Product">Minimum Viable Product</option>
                  <option value="Early Traction">Early Traction</option>
                  <option value="Scaling">Scaling</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Funding Goal (USD)</label>
                <input
                  type="number"
                  className="form-input"
                  required
                  value={fundingGoal}
                  onChange={(e) => setFundingGoal(e.target.value)}
                />
              </div>
            </div>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginTop: '12px', color: 'var(--text-primary)' }}>
              Business Detail & Strategy
            </h3>

            <div className="form-group">
              <label className="form-label">Detailed Description</label>
              <textarea
                className="form-input"
                rows={3}
                placeholder="Give a thorough description of your startup business..."
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Problem Statement</label>
              <textarea
                className="form-input"
                rows={2}
                placeholder="What critical customer pain point is your company solving?"
                required
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Our Solution</label>
              <textarea
                className="form-input"
                rows={2}
                placeholder="Describe your product technology and why it solves the problem..."
                required
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Market Size & Target Audience</label>
              <textarea
                className="form-input"
                rows={2}
                placeholder="What is your TAM/SAM/SOM and who is your ideal customer profile?"
                required
                value={marketSize}
                onChange={(e) => setMarketSize(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Business Model & Monetization</label>
              <textarea
                className="form-input"
                rows={2}
                placeholder="How does your company generate revenue? Pricing tiers, direct sales, commissions?"
                required
                value={businessModel}
                onChange={(e) => setBusinessModel(e.target.value)}
              />
            </div>

            {/* Team details section */}
            <h3 style={{
              fontSize: '1.2rem',
              fontWeight: 700,
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '12px',
              marginTop: '12px',
              color: 'var(--text-primary)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              Team Members
              <button
                type="button"
                onClick={handleAddTeamMember}
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Plus size={14} />
                Add Member
              </button>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {team.map((member, index) => (
                <div key={index} style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr auto',
                  gap: '12px',
                  alignItems: 'end',
                  backgroundColor: 'rgba(10, 7, 20, 0.4)',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)'
                }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Member Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Jane Smith"
                      value={member.name}
                      onChange={(e) => handleTeamMemberChange(index, 'name', e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Role</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="CTO / Lead Scientist"
                      value={member.role}
                      onChange={(e) => handleTeamMemberChange(index, 'role', e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Prior Experience</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 5 yrs in AI research"
                      value={member.experience}
                      onChange={(e) => handleTeamMemberChange(index, 'experience', e.target.value)}
                    />
                  </div>
                  {team.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTeamMember(index)}
                      style={{
                        padding: '10px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        color: '#EF4444',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '42px'
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ height: '48px', width: '100%', marginTop: '16px' }}
            >
              {loading ? (
                <span style={{
                  width: '20px',
                  height: '20px',
                  border: '2px solid rgba(255,255,255,0.2)',
                  borderTop: '2px solid #fff',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                  display: 'inline-block'
                }} />
              ) : (
                <>
                  <Save size={18} />
                  Save Startup Details
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default IdeaSubmission;
