import React, { useState } from 'react';
import { Bell, User, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ title }) => {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    { id: 1, title: 'AI evaluation ready', text: 'Evaluation score and SWOT are ready.', time: '5m ago' },
    { id: 2, title: 'New Investor Match!', text: 'Aurora Venture Capital matches 92%.', time: '1h ago' }
  ];

  return (
    <header style={{
      height: '70px',
      backgroundColor: 'var(--glass-bg)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border-color)',
      padding: '0 32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 90
    }}>
      {/* Title / Section Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit' }}>
          {title || 'Overview'}
        </h2>
        {user?.role === 'startup' && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.75rem',
            padding: '3px 8px',
            backgroundColor: 'rgba(124, 58, 237, 0.15)',
            border: '1px solid rgba(124, 58, 237, 0.2)',
            borderRadius: '999px',
            color: '#A78BFA',
            fontWeight: 600
          }}>
            <Sparkles size={12} />
            AI Co-Pilot Active
          </div>
        )}
      </div>

      {/* User Context, Alerts */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Notifications Icon Toggle */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px',
              borderRadius: '50%',
              transition: 'background 0.2s',
              backgroundColor: showNotifications ? 'rgba(255,255,255,0.05)' : 'transparent'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.05)'}
            onMouseLeave={(e) => {
              if(!showNotifications) e.target.style.backgroundColor = 'transparent';
            }}
          >
            <Bell size={20} />
            <span style={{
              position: 'absolute',
              top: '4px',
              right: '4px',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#EF4444'
            }} />
          </button>

          {/* Notifications Dropdown menu */}
          {showNotifications && (
            <div style={{
              position: 'absolute',
              right: 0,
              top: '45px',
              width: '320px',
              backgroundColor: '#1E293B',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)',
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              zIndex: 95
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#F8FAFC' }}>Notifications</span>
                <span style={{ fontSize: '0.75rem', color: '#3b82f6', cursor: 'pointer' }}>Mark all read</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {notifications.map((n) => (
                  <div key={n.id} style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#F8FAFC' }}>{n.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>{n.text}</div>
                    <div style={{ fontSize: '0.65rem', color: '#64748B', alignSelf: 'flex-end', marginTop: '2px' }}>{n.time}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile indicator */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          paddingLeft: '16px',
          borderLeft: '1px solid rgba(255,255,255,0.08)'
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: 'rgba(37, 99, 235, 0.1)',
            border: '1px solid rgba(37, 99, 235, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#2563EB'
          }}>
            <User size={16} />
          </div>
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#F8FAFC' }}>
            {user?.name}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
