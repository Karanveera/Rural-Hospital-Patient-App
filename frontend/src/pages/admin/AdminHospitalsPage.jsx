import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Building2, Plus, Phone, MapPin, XCircle } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const AdminHospitalsPage = () => {
  const [hospitals, setHospitals] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyNumber, setEmergencyNumber] = useState('911');
  const [totalBeds, setTotalBeds] = useState(150);
  const [availableBeds, setAvailableBeds] = useState(30);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchHospitals = async () => {
    try {
      const res = await axios.get('/api/admin/hospitals');
      setHospitals(res.data || []);
    } catch (err) {
      console.error('Fetch hospitals error:', err);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await axios.post('/api/admin/hospitals', {
        name,
        location,
        phone,
        emergency_number: emergencyNumber,
        total_beds: parseInt(totalBeds),
        available_beds: parseInt(availableBeds)
      });

      setMessage('Hospital facility registered!');
      setShowAddModal(false);
      setName('');
      setLocation('');
      fetchHospitals();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add hospital.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Affiliated Hospitals & Medical Centers</h2>
          <p style={{ color: 'var(--ink-muted)' }}>Platform hospital registry, location, bed capacity, and emergency hotline dispatching</p>
        </div>

        <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
          <Plus size={18} /> Register New Hospital
        </button>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Hospital Name</th>
                <th>Location / Address</th>
                <th>Phone Hotline</th>
                <th>Emergency No.</th>
                <th>Bed Capacity</th>
              </tr>
            </thead>
            <tbody>
              {hospitals.map(h => (
                <tr key={h.id}>
                  <td>#{h.id}</td>
                  <td style={{ fontWeight: 600 }}>{h.name}</td>
                  <td>{h.location}</td>
                  <td>{h.phone}</td>
                  <td style={{ color: '#c82323', fontWeight: 700 }}>{h.emergency_number}</td>
                  <td>{h.available_beds} / {h.total_beds} beds free</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Hospital Modal */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '520px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Register Hospital Center</h3>
              <button onClick={() => setShowAddModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label className="form-label">Hospital Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. St. Jude Children Hospital" className="form-input" />
              </div>

              <div className="form-group">
                <label className="form-label">Location / Address</label>
                <input type="text" required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="100 Healthcare Blvd" className="form-input" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div className="form-group">
                  <label className="form-label">Phone Hotline</label>
                  <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 800-HEAL" className="form-input" />
                </div>

                <div className="form-group">
                  <label className="form-label">Emergency No.</label>
                  <input type="text" value={emergencyNumber} onChange={(e) => setEmergencyNumber(e.target.value)} className="form-input" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div className="form-group">
                  <label className="form-label">Total Beds</label>
                  <input type="number" value={totalBeds} onChange={(e) => setTotalBeds(e.target.value)} className="form-input" />
                </div>

                <div className="form-group">
                  <label className="form-label">Available Beds</label>
                  <input type="number" value={availableBeds} onChange={(e) => setAvailableBeds(e.target.value)} className="form-input" />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Register Hospital
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHospitalsPage;
