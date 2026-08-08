import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Stethoscope, Building2, Calendar, FileText, UserCheck, Activity, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const StaffDashboard = () => {
  const { user } = useAuth();
  const [roster, setRoster] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rosterRes, admRes] = await Promise.all([
          axios.get('/api/staff/roster'),
          axios.get('/api/staff/admissions')
        ]);
        setRoster(rosterRes.data || []);
        setAdmissions(admRes.data || []);
      } catch (err) {
        console.error('Fetch staff dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const activeInpatients = admissions.filter(a => a.status === 'admitted');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header Banner with Deep Blue Staff Accent */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #133a68 0%, #1d4e89 100%)', color: '#ffffff', border: 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="role-badge staff" style={{ background: 'rgba(255,255,255,0.18)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)', marginBottom: '0.6rem' }}>
              Hospital Staff & Operations Portal
            </span>
            <h1 style={{ color: '#ffffff', fontSize: '2.1rem', marginBottom: '0.4rem' }}>
              Staff Command Center — {user?.name || 'Dr. Vance'}
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.98rem' }}>
              Doctor rosters, patient admissions, appointment QR verification, and discharge summaries.
            </p>
          </div>

          <Link to="/staff/admissions" className="btn btn-gold" style={{ padding: '0.8rem 1.4rem' }}>
            <Plus size={18} /> Admit New Patient
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.2rem' }}>
        <div className="card" style={{ borderLeft: '4px solid #1d4e89' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>On-Duty Doctors</span>
          <h2 style={{ fontSize: '1.8rem', color: '#1d4e89', margin: '0.3rem 0' }}>{roster.length}</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>Active Shift Roster</span>
        </div>

        <div className="card" style={{ borderLeft: '4px solid var(--accent-gold)' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Active Inpatients</span>
          <h2 style={{ fontSize: '1.8rem', color: 'var(--accent-gold)', margin: '0.3rem 0' }}>{activeInpatients.length}</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>Currently Admitted Wards</span>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #1e7e44' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Available Beds</span>
          <h2 style={{ fontSize: '1.8rem', color: '#1e7e44', margin: '0.3rem 0' }}>42 / 250</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>HealNova Central Center</span>
        </div>
      </div>

      {/* Roster & Inpatients Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
        {/* On Duty Doctor Roster */}
        <div className="card">
          <div className="card-header">
            <h3>On-Duty Doctor Shifts</h3>
            <Link to="/staff/roster" style={{ fontSize: '0.88rem', fontWeight: 600 }}>Full Schedule</Link>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialty</th>
                  <th>Shift Timing</th>
                  <th>Days</th>
                </tr>
              </thead>
              <tbody>
                {roster.slice(0, 4).map(doc => (
                  <tr key={doc.id}>
                    <td style={{ fontWeight: 600 }}>{doc.name}</td>
                    <td><span className="badge badge-gold">{doc.specialization}</span></td>
                    <td>{doc.shift_timing}</td>
                    <td>{doc.available_days}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Current Inpatient Admissions */}
        <div className="card">
          <div className="card-header">
            <h3>Active Inpatient Wards</h3>
            <Link to="/staff/admissions" style={{ fontSize: '0.88rem', fontWeight: 600 }}>Manage Admissions</Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {activeInpatients.map(adm => (
              <div key={adm.id} style={{ padding: '0.9rem', background: 'var(--paper-bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                  <strong style={{ fontSize: '1rem', color: 'var(--ink-main)' }}>{adm.patient_name}</strong>
                  <span className="badge badge-warning">Admitted</span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', marginBottom: '0.2rem' }}>
                  <strong>Diagnosis:</strong> {adm.primary_diagnosis}
                </p>
                <p style={{ fontSize: '0.82rem', color: 'var(--ink-subtle)' }}>
                  Attending: {adm.attending_doctor} • Admitted: {adm.admission_date}
                </p>
              </div>
            ))}

            {activeInpatients.length === 0 && (
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '1.5rem' }}>
                No active inpatient admissions.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
