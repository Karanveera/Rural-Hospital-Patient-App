import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Trash2 } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const AdminPatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await axios.get('/api/admin/patients');
      setPatients(res.data || []);
    } catch (err) {
      console.error('Fetch patients error:', err);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to remove patient account "${userName}"?`)) return;
    try {
      await axios.delete(`/api/admin/users/${userId}`);
      setMessage(`Patient ${userName} removed.`);
      fetchPatients();
    } catch (err) {
      setError('Failed to delete user.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div>
        <h2>Registered Patients Registry</h2>
        <p style={{ color: 'var(--ink-muted)' }}>Platform user accounts, medical profiles, and registration records</p>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Patient Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Age / Gender</th>
                <th>Blood Group</th>
                <th>Allergies / Conditions</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map(p => (
                <tr key={p.id}>
                  <td>#{p.id}</td>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td>{p.email}</td>
                  <td>{p.phone || 'N/A'}</td>
                  <td>{p.age ? `${p.age} yrs, ${p.gender}` : 'N/A'}</td>
                  <td><span className="badge badge-gold">{p.blood_group || 'O+'}</span></td>
                  <td style={{ fontSize: '0.85rem' }}>{p.allergies ? `${p.allergies} • ${p.medical_conditions || ''}` : 'None'}</td>
                  <td>
                    <button onClick={() => handleDeleteUser(p.id, p.name)} className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                      <Trash2 size={14} /> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPatientsPage;
