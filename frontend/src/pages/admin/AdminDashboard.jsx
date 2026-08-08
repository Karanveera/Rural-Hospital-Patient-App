import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Shield, Building2, Stethoscope, Users, ShoppingBag, DollarSign, AlertTriangle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/admin/stats');
      setStats(res.data);
    } catch (err) {
      console.error('Fetch admin stats error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header Banner with Charcoal Admin Accent */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #2b2f29 0%, #3a3f37 100%)', color: '#ffffff', border: 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="role-badge admin" style={{ background: 'rgba(255,255,255,0.18)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)', marginBottom: '0.6rem' }}>
              System Administrator Overseer
            </span>
            <h1 style={{ color: '#ffffff', fontSize: '2.1rem', marginBottom: '0.4rem' }}>
              HealNova Platform Control Center
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.98rem' }}>
              Comprehensive oversight of hospitals, medical staff, registered patients, and pharmacies.
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.2rem' }}>
        <div className="card" style={{ borderTop: '4px solid var(--role-patient)' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Registered Patients</span>
          <h2 style={{ fontSize: '1.8rem', color: 'var(--primary-teal)', margin: '0.3rem 0' }}>{stats?.patients || 0}</h2>
          <Link to="/admin/patients" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Manage Patients →</Link>
        </div>

        <div className="card" style={{ borderTop: '4px solid var(--role-staff)' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Hospital Doctors</span>
          <h2 style={{ fontSize: '1.8rem', color: '#1d4e89', margin: '0.3rem 0' }}>{stats?.doctors || 0}</h2>
          <Link to="/admin/doctors" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Manage Doctors →</Link>
        </div>

        <div className="card" style={{ borderTop: '4px solid var(--accent-gold)' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Affiliated Hospitals</span>
          <h2 style={{ fontSize: '1.8rem', color: 'var(--accent-gold)', margin: '0.3rem 0' }}>{stats?.hospitals || 0}</h2>
          <Link to="/admin/hospitals" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Manage Hospitals →</Link>
        </div>

        <div className="card" style={{ borderTop: '4px solid var(--role-pharmacy)' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Medical Shops</span>
          <h2 style={{ fontSize: '1.8rem', color: '#6b3fa0', margin: '0.3rem 0' }}>{stats?.pharmacies || 0}</h2>
          <Link to="/admin/shops" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Manage Pharmacies →</Link>
        </div>

        <div className="card" style={{ borderTop: '4px solid #1e7e44' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Total E-Commerce Revenue</span>
          <h2 style={{ fontSize: '1.8rem', color: '#1e7e44', margin: '0.3rem 0' }}>${(stats?.totalRevenue || 0).toFixed(2)}</h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--ink-subtle)' }}>Pharmacy Orders</span>
        </div>
      </div>

      {/* Navigation Quick Access */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.2rem' }}>
        <Link to="/admin/hospitals" className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none' }}>
          <Building2 size={32} style={{ color: 'var(--accent-gold)' }} />
          <div>
            <h4 style={{ color: 'var(--ink-main)' }}>Hospitals Data Table</h4>
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.85rem' }}>Beds & Emergency Nos.</span>
          </div>
        </Link>

        <Link to="/admin/doctors" className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none' }}>
          <Stethoscope size={32} style={{ color: '#1d4e89' }} />
          <div>
            <h4 style={{ color: 'var(--ink-main)' }}>Doctor Schedules</h4>
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.85rem' }}>Specialists & Roster</span>
          </div>
        </Link>

        <Link to="/admin/patients" className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none' }}>
          <Users size={32} style={{ color: 'var(--primary-teal)' }} />
          <div>
            <h4 style={{ color: 'var(--ink-main)' }}>Registered Patients</h4>
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.85rem' }}>Accounts & Demographics</span>
          </div>
        </Link>

        <Link to="/admin/shops" className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none' }}>
          <ShoppingBag size={32} style={{ color: '#6b3fa0' }} />
          <div>
            <h4 style={{ color: 'var(--ink-main)' }}>Pharmacy Outlets</h4>
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.85rem' }}>Medical Shop Accounts</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
