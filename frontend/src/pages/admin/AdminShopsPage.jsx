import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingBag, Trash2 } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const AdminShopsPage = () => {
  const [shops, setShops] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchShops();
  }, []);

  const fetchShops = async () => {
    try {
      const res = await axios.get('/api/admin/shops');
      setShops(res.data || []);
    } catch (err) {
      console.error('Fetch shops error:', err);
    }
  };

  const handleDeleteShop = async (userId, shopName) => {
    if (!window.confirm(`Are you sure you want to delete pharmacy outlet "${shopName}"?`)) return;
    try {
      await axios.delete(`/api/admin/users/${userId}`);
      setMessage(`Shop ${shopName} removed.`);
      fetchShops();
    } catch (err) {
      setError('Failed to delete shop.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div>
        <h2>Affiliated Pharmacies & Medical Shops</h2>
        <p style={{ color: 'var(--ink-muted)' }}>Registered e-commerce pharmacy accounts and contact info</p>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Pharmacy Outlet Name</th>
                <th>Email Address</th>
                <th>Contact Phone</th>
                <th>Member Since</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shops.map(s => (
                <tr key={s.id}>
                  <td>#{s.id}</td>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.phone || 'N/A'}</td>
                  <td>{s.created_at ? s.created_at.split('T')[0] : '2026-08-01'}</td>
                  <td>
                    <button onClick={() => handleDeleteShop(s.id, s.name)} className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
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

export default AdminShopsPage;
