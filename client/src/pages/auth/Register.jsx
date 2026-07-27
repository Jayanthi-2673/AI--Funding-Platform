import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserPlus, Mail, Lock, User, Briefcase, Globe, DollarSign } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('startup');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Investor specific fields
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [minInvestment, setMinInvestment] = useState(10000);
  const [maxInvestment, setMaxInvestment] = useState(250000);
  const [industriesFocus, setIndustriesFocus] = useState('SaaS, Artificial Intelligence, Fintech');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const userData = {
      name,
      email,
      password,
      role
    };

    if (role === 'investor') {
      userData.investorProfile = {
        company,
        description,
        minInvestment: Number(minInvestment),
        maxInvestment: Number(maxInvestment),
        industriesFocus: industriesFocus.split(',').map(s => s.trim())
      };
    }

    const res = await register(userData);
    setLoading(false);

    if (res.success) {
      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (role === 'investor') {
        navigate('/investor/dashboard');
      } else {
        navigate('/startup/dashboard');
      }
    } else {
      setError(res.error || 'Registration failed');
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#0F172A',
      padding: '40px 20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Glows */}
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(37,99,235,0.1) 0%, rgba(0,0,0,0) 70%)',
        top: '5%',
        right: '10%',
        zIndex: 1
      }} />
      <div style={{
        position: 'absolute',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, rgba(0,0,0,0) 70%)',
        bottom: '5%',
        left: '5%',
        zIndex: 1
      }} />

      {/* Main glass box */}
      <div className="glass-card animate-slide-up" style={{
        width: '100%',
        maxWidth: '560px',
        zIndex: 10,
        position: 'relative'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#F8FAFC', marginBottom: '8px' }}>
            Create Account
          </h1>
          <p style={{ color: '#94A3B8', fontSize: '0.9rem' }}>
            Join the platform as a Startup, Investor, or Admin
          </p>
        </div>

        {error && (
          <div style={{
            padding: '12px',
            borderRadius: '8px',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#EF4444',
            fontSize: '0.85rem',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748B' }} size={16} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="John Doe"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ paddingLeft: '40px', width: '100%' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748B' }} size={16} />
                <input
                  type="email"
                  className="form-input"
                  placeholder="john@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '40px', width: '100%' }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748B' }} size={16} />
                <input
                  type="password"
                  className="form-input"
                  placeholder="Min 6 chars"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: '40px', width: '100%' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Select Account Role</label>
              <select
                className="form-input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={{ width: '100%', height: '43px', backgroundColor: '#0F172A' }}
              >
                <option value="startup">Startup Founder</option>
                <option value="investor">Angel / Venture Capitalist</option>
                <option value="admin">System Administrator</option>
              </select>
            </div>
          </div>

          {/* Conditional investor registration card */}
          {role === 'investor' && (
            <div className="animate-fade" style={{
              padding: '16px',
              borderRadius: '12px',
              backgroundColor: 'rgba(15,23,42,0.4)',
              border: '1px solid rgba(255,255,255,0.05)',
              marginTop: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <h3 style={{ fontSize: '0.95rem', color: '#A78BFA', fontWeight: 600 }}>Investor Profile Details</h3>
              
              <div className="form-group">
                <label className="form-label">Venture Firm / Company</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Aurora Ventures"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Investment Thesis Summary</label>
                <textarea
                  className="form-input"
                  rows={2}
                  placeholder="Describe your funding focus (SaaS, deeptech, healthtech...)"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Min Ticket (USD)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={minInvestment}
                    onChange={(e) => setMinInvestment(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Max Ticket (USD)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={maxInvestment}
                    onChange={(e) => setMaxInvestment(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Target Sectors (Comma separated)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="SaaS, Artificial Intelligence, Energy"
                  value={industriesFocus}
                  onChange={(e) => setIndustriesFocus(e.target.value)}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: '16px', height: '48px' }}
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
                <UserPlus size={18} />
                Create Account
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.9rem' }}>
          <span style={{ color: '#94A3B8' }}>Already have an account? </span>
          <Link to="/login" style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'none' }}>
            Login here
          </Link>
        </div>
      </div>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Register;
