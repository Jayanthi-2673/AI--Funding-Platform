import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import Sidebar from '../../components/Sidebar/Sidebar';
import Navbar from '../../components/Navbar/Navbar';
import { Shield, Users, Lightbulb, Compass, Save, CheckCircle2, Award } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form states for creating Scheme
  const [schemeTitle, setSchemeTitle] = useState('');
  const [schemeDesc, setSchemeDesc] = useState('');
  const [schemeElig, setSchemeElig] = useState('');
  const [schemeAmt, setSchemeAmt] = useState(100000);
  const [schemeAgency, setSchemeAgency] = useState('Gov');
  const [schemeSectors, setSchemeSectors] = useState('Software, Artificial Intelligence');
  const [schemeSuccess, setSchemeSuccess] = useState(false);

  // Form states for Incubator
  const [incName, setIncName] = useState('');
  const [incDesc, setIncDesc] = useState('');
  const [incLoc, setIncLoc] = useState('');
  const [incSectors, setIncSectors] = useState('Software, SaaS');
  const [incBenefits, setIncBenefits] = useState('Cloud credits, VC Mentorship');
  const [incSuccess, setIncSuccess] = useState(false);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const statsRes = await API.get('/admin/stats');
      const usersRes = await API.get('/admin/users');
      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (usersRes.data.success) setUsers(usersRes.data.users);
    } catch (err) {
      setError('Failed to fetch system details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleCreateScheme = async (e) => {
    e.preventDefault();
    setSchemeSuccess(false);
    try {
      const res = await API.post('/admin/schemes', {
        title: schemeTitle,
        description: schemeDesc,
        eligibility: schemeElig,
        fundingAmount: Number(schemeAmt),
        agency: schemeAgency,
        focusSectors: schemeSectors.split(',').map(s => s.trim())
      });
      if (res.data.success) {
        setSchemeSuccess(true);
        setSchemeTitle('');
        setSchemeDesc('');
        setSchemeElig('');
        setSchemeAmt(100000);
        // Refresh counts
        const statsRes = await API.get('/admin/stats');
        if (statsRes.data.success) setStats(statsRes.data.stats);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateIncubator = async (e) => {
    e.preventDefault();
    setIncSuccess(false);
    try {
      const res = await API.post('/admin/incubators', {
        name: incName,
        description: incDesc,
        location: incLoc,
        focusSectors: incSectors.split(',').map(s => s.trim()),
        benefits: incBenefits.split(',').map(s => s.trim())
      });
      if (res.data.success) {
        setIncSuccess(true);
        setIncName('');
        setIncDesc('');
        setIncLoc('');
        // Refresh counts
        const statsRes = await API.get('/admin/stats');
        if (statsRes.data.success) setStats(statsRes.data.stats);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const StatBox = ({ icon, count, label }) => (
    <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, minWidth: '180px' }}>
      <div style={{
        width: '45px',
        height: '45px',
        borderRadius: '10px',
        backgroundColor: 'rgba(37,99,235,0.1)',
        color: '#2563EB',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{count}</div>
        <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>{label}</div>
      </div>
    </div>
  );

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <main className="main-content">
        <Navbar title="System Administrator Dashboard" />

        <div className="animate-slide-up" style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {error && <div style={{ color: '#EF4444' }}>{error}</div>}

          {/* Stats counts grid */}
          {stats && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
              <StatBox icon={<Users size={20} />} count={stats.totalUsers} label="Total Accounts" />
              <StatBox icon={<Lightbulb size={20} />} count={stats.startupsCount} label="Submitted Ideas" />
              <StatBox icon={<Compass size={20} />} count={stats.schemesCount} label="Grants / Schemes" />
              <StatBox icon={<Award size={20} />} count={stats.incubatorsCount} label="Active Incubators" />
            </div>
          )}

          {/* Forms & User Database Panel grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
            
            {/* Left Col: Creation Forms */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Scheme Addition Form */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '10px', marginBottom: '16px' }}>
                  Publish Government Grant / Scheme
                </h3>
                
                {schemeSuccess && (
                  <div style={{ color: '#22C55E', fontSize: '0.8rem', marginBottom: '12px', display: 'flex', gap: '4px', alignItems: 'center' }}>
                    <CheckCircle2 size={14} /> Scheme created successfully!
                  </div>
                )}

                <form onSubmit={handleCreateScheme} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Scheme Title</label>
                    <input type="text" className="form-input" required value={schemeTitle} onChange={(e) => setSchemeTitle(e.target.value)} placeholder="e.g. AI-Seed Phase Grant" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Agency / Authority</label>
                    <input type="text" className="form-input" required value={schemeAgency} onChange={(e) => setSchemeAgency(e.target.value)} placeholder="e.g. National R&D Council" />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group">
                      <label className="form-label">Amount (USD)</label>
                      <input type="number" className="form-input" required value={schemeAmt} onChange={(e) => setSchemeAmt(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Target Sectors</label>
                      <input type="text" className="form-input" required value={schemeSectors} onChange={(e) => setSchemeSectors(e.target.value)} placeholder="SaaS, Artificial Intelligence" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea rows={2} className="form-input" required value={schemeDesc} onChange={(e) => setSchemeDesc(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Eligibility Rules</label>
                    <input type="text" className="form-input" required value={schemeElig} onChange={(e) => setSchemeElig(e.target.value)} placeholder="Must be incorporated, under 10 employees" />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }}>
                    <Save size={16} /> Publish Scheme
                  </button>
                </form>
              </div>

              {/* Incubator Addition Form */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '10px', marginBottom: '16px' }}>
                  Register Incubator / Accelerator Hub
                </h3>
                
                {incSuccess && (
                  <div style={{ color: '#22C55E', fontSize: '0.8rem', marginBottom: '12px', display: 'flex', gap: '4px', alignItems: 'center' }}>
                    <CheckCircle2 size={14} /> Incubator added successfully!
                  </div>
                )}

                <form onSubmit={handleCreateIncubator} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group">
                      <label className="form-label">Incubator Name</label>
                      <input type="text" className="form-input" required value={incName} onChange={(e) => setIncName(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Location</label>
                      <input type="text" className="form-input" required value={incLoc} onChange={(e) => setIncLoc(e.target.value)} placeholder="New York, NY" />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group">
                      <label className="form-label">Focus Sectors</label>
                      <input type="text" className="form-input" required value={incSectors} onChange={(e) => setIncSectors(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Core Benefits</label>
                      <input type="text" className="form-input" required value={incBenefits} onChange={(e) => setIncBenefits(e.target.value)} placeholder="Mentorship, $50k cloud credits" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Program Description</label>
                    <textarea rows={2} className="form-input" required value={incDesc} onChange={(e) => setIncDesc(e.target.value)} />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }}>
                    <Save size={16} /> Register Program
                  </button>
                </form>
              </div>

            </div>

            {/* Right Col: User Database Table */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '10px', marginBottom: '16px' }}>
                Account Directories
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '600px', overflowY: 'auto' }}>
                {loading ? (
                  <div style={{ color: '#64748B', fontSize: '0.85rem' }}>Loading directories...</div>
                ) : users.length === 0 ? (
                  <div style={{ color: '#64748B', fontSize: '0.85rem' }}>No user accounts active.</div>
                ) : (
                  users.map(u => (
                    <div key={u._id} style={{
                      backgroundColor: 'rgba(15,23,42,0.4)',
                      padding: '12px',
                      borderRadius: '10px',
                      border: '1px solid rgba(255,255,255,0.03)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{u.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{u.email}</div>
                      </div>
                      
                      <span className={`badge ${u.role === 'admin' ? 'badge-danger' : u.role === 'investor' ? 'badge-primary' : 'badge-success'}`}>
                        {u.role}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
