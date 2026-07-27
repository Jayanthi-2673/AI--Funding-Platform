import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Lightbulb,
  TrendingUp,
  FileText,
  FileCode,
  LogOut,
  Compass,
  Zap,
  BarChart3,
  Users,
  ShieldCheck
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Define links based on role
  const getLinks = () => {
    switch (user.role) {
      case 'startup':
        return [
          { to: '/startup/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
          { to: '/startup/submit-idea', label: 'Submit Idea', icon: <Lightbulb size={20} /> },
          { to: '/startup/evaluation', label: 'AI Evaluation', icon: <Zap size={20} /> },
          { to: '/startup/swot', label: 'SWOT Analysis', icon: <BarChart3 size={20} /> },
          { to: '/startup/proposal-builder', label: 'Pitch & Proposal', icon: <FileText size={20} /> },
          { to: '/startup/matches', label: 'Funding Matches', icon: <Compass size={20} /> }
        ];
      case 'investor':
        return [
          { to: '/investor/dashboard', label: 'Startups Feed', icon: <LayoutDashboard size={20} /> }
        ];
      case 'admin':
        return [
          { to: '/admin/dashboard', label: 'System Overview', icon: <ShieldCheck size={20} /> }
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  return (
    <aside style={{
      width: '260px',
      height: '100vh',
      backgroundColor: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border-color)',
      position: 'fixed',
      left: 0,
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '24px 16px',
      zIndex: 100
    }}>
      <div>
        {/* Logo Branding */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '36px',
          paddingLeft: '8px'
        }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '1.2rem',
            color: '#F5F3FF'
          }}>
            F
          </div>
          <span style={{
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 800,
            fontSize: '1.25rem',
            letterSpacing: '-0.02em',
            background: 'linear-gradient(to right, #F8FAFC, #94A3B8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            FundAI Platform
          </span>
        </div>

        {/* User context card */}
        <div style={{
          padding: '12px',
          borderRadius: '12px',
          backgroundColor: 'rgba(10, 7, 20, 0.4)',
          marginBottom: '24px',
          border: '1px solid var(--border-color)'
        }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</div>
          <div style={{ 
            fontSize: '0.75rem', 
            color: user.role === 'admin' ? 'var(--danger)' : user.role === 'investor' ? 'var(--secondary)' : 'var(--success)',
            textTransform: 'uppercase',
            fontWeight: 700,
            marginTop: '2px',
            letterSpacing: '0.05em'
          }}>{user.role}</div>
        </div>

        {/* Links Navigation */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px',
                borderRadius: '10px',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'var(--primary-glow)' : 'transparent',
                border: isActive ? '1px solid var(--border-focus)' : '1px solid transparent',
                textDecoration: 'none',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.95rem',
                transition: 'all 0.2s ease'
              })}
            >
              {link.icon}
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Logout Action */}
      <button
        onClick={handleLogout}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px',
          borderRadius: '10px',
          color: '#EF4444',
          backgroundColor: 'rgba(239, 68, 68, 0.05)',
          border: '1px solid rgba(239, 68, 68, 0.1)',
          cursor: 'pointer',
          fontWeight: 600,
          fontSize: '0.95rem',
          textAlign: 'left',
          width: '100%',
          transition: 'all 0.2s ease'
        }}
      >
        <LogOut size={20} />
        Logout
      </button>
    </aside>
  );
};

export default Sidebar;
