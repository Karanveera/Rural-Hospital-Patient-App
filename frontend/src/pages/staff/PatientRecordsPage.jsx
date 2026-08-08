import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, UserCheck, FileText, Phone, Mail, MapPin, AlertTriangle } from 'lucide-react';

const PatientRecordsPage = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatients();
  }, [search]);

  const fetchPatients = async () => {
    try {
      const res = await axios.get('/api/staff/patients-lookup', {
        params: { search }
      });
      setPatients(res.data || []);
    } catch (err) {
      console.error('Fetch patients error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div>
        <h2>Patient Records Directory</h2>
        <p style={{ color: 'var(--ink-muted)' }}>Lookup registered patient medical details, allergies, pre-existing conditions, and emergency contacts</p>
      </div>

      <div className="card" style={{ padding: '1rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--ink-subtle)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient by name, email, or phone..."
            className="form-input"
            style={{ paddingLeft: '2.4rem' }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {patients.map(p => (
          <div key={p.id} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem', paddingBottom: '0.8rem', borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', overflow: 'hidden', border: '1px solid var(--border-hairline)' }}>
                <img src={p.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div>
                <h4 style={{ fontSize: '1.1rem', color: 'var(--primary-teal)' }}>{p.name}</h4>
                <span className="badge badge-gold">{p.gender || 'Female'}, {p.age || 29} yrs • {p.blood_group || 'O+'}</span>
              </div>
            </div>

            <div style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <p><strong>Email:</strong> {p.email}</p>
              <p><strong>Phone:</strong> {p.phone || 'N/A'}</p>
              <p><strong>Allergies:</strong> {p.allergies || 'None reported'}</p>
              <p><strong>Medical Conditions:</strong> {p.medical_conditions || 'None reported'}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PatientRecordsPage;
