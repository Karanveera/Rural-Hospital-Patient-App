import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, CheckCircle, Truck, PhoneCall, MapPin, UserCheck, ShieldAlert, XCircle } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';
import { useAuth } from '../../context/AuthContext';

const SOSControlRoomPage = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [selectedAlertForDispatch, setSelectedAlertForDispatch] = useState(null);
  const [selectedAmbulanceId, setSelectedAmbulanceId] = useState('');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 4000);
    return () => clearInterval(interval);
  }, []);

  const fetchAlerts = async () => {
    try {
      const [alertsRes, ambRes] = await Promise.all([
        axios.get('/api/staff/sos-alerts'),
        axios.get('/api/admin/ambulances')
      ]);
      setAlerts(alertsRes.data || []);
      setAmbulances(ambRes.data || []);
    } catch (err) {
      console.error('Fetch SOS error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptAlert = async (alertId) => {
    setError('');
    setMessage('');

    try {
      const res = await axios.post(`/api/staff/sos-alerts/${alertId}/accept`, {
        hospital_id: 1,
        hospital_name: 'HealNova Central Medical Center'
      });
      setMessage(res.data.message);
      fetchAlerts();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to accept SOS alert.');
    }
  };

  const handleOpenDispatchModal = (alert) => {
    setSelectedAlertForDispatch(alert);
    const available = ambulances.filter(a => a.status === 'available');
    if (available.length > 0) {
      setSelectedAmbulanceId(available[0].id);
    }
  };

  const handleDispatchSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const res = await axios.post(`/api/staff/sos-alerts/${selectedAlertForDispatch.id}/dispatch-ambulance`, {
        ambulance_id: selectedAmbulanceId
      });
      setMessage(res.data.message);
      setSelectedAlertForDispatch(null);
      fetchAlerts();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to dispatch ambulance.');
    }
  };

  const activeBroadcasts = alerts.filter(a => a.status === 'broadcasted');
  const acceptedAlerts = alerts.filter(a => a.status === 'accepted');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ color: '#d93838', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShieldAlert size={28} /> Emergency SOS Control Room
          </h2>
          <p style={{ color: 'var(--ink-muted)' }}>Real-time emergency broadcast intake, single-hospital claim locking, and ambulance dispatch</p>
        </div>

        <div style={{ display: 'flex', gap: '0.8rem' }}>
          <span className="badge badge-danger" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
            {activeBroadcasts.length} Active Broadcasts
          </span>
          <span className="badge badge-success" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
            {acceptedAlerts.length} Claimed / Dispatched
          </span>
        </div>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      {/* Active Broadcast Alerts Grid */}
      <div>
        <h3 style={{ marginBottom: '1rem', color: '#d93838' }}>Active Incoming Emergency Broadcasts</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {activeBroadcasts.map(alert => (
            <div
              key={alert.id}
              className="card"
              style={{
                border: '2px solid #d93838',
                boxShadow: '0 0 15px rgba(217, 56, 56, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.8rem' }}>
                  <div>
                    <span className="badge badge-danger" style={{ marginBottom: '0.3rem' }}>
                      BROADCASTED EMERGENCY #{alert.id}
                    </span>
                    <h4 style={{ fontSize: '1.2rem', color: 'var(--ink-main)' }}>{alert.patient_name}</h4>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>
                    {alert.created_at ? alert.created_at.split('T')[1]?.substring(0, 5) : 'Just now'}
                  </span>
                </div>

                <div style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem' }}>
                  <p><strong>Phone:</strong> {alert.patient_phone || 'N/A'}</p>
                  <p><strong>GPS Location:</strong> Lat {alert.latitude}, Lng {alert.longitude}</p>
                  <p><strong>Address:</strong> {alert.address}</p>
                  <p><strong>Allergies:</strong> {alert.allergies || 'None reported'}</p>
                  <p><strong>Conditions:</strong> {alert.medical_conditions || 'None reported'}</p>
                  <p style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                    <strong>Emergency Contact:</strong> {alert.emergency_contact_name} ({alert.emergency_contact_phone})
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button
                  onClick={() => handleAcceptAlert(alert.id)}
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '0.75rem', fontWeight: 700, background: '#1e7e44' }}
                >
                  <CheckCircle size={18} /> Accept Emergency & Lock Claim
                </button>
              </div>
            </div>
          ))}

          {activeBroadcasts.length === 0 && (
            <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2.5rem', color: 'var(--ink-muted)' }}>
              <CheckCircle size={40} style={{ color: '#1e7e44', marginBottom: '0.8rem' }} />
              <p>No active unassigned emergency broadcasts. Monitoring live feed...</p>
            </div>
          )}
        </div>
      </div>

      {/* Claimed & Dispatched Emergencies Data Table */}
      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Claimed Emergency Log & Ambulance Dispatching</h3>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Alert ID</th>
                <th>Patient</th>
                <th>Claiming Hospital</th>
                <th>Location</th>
                <th>Ambulance Assigned</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {acceptedAlerts.map(alert => (
                <tr key={alert.id}>
                  <td>#{alert.id}</td>
                  <td style={{ fontWeight: 600 }}>
                    {alert.patient_name}
                    <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{alert.patient_phone}</span>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--primary-teal)' }}>{alert.accepted_by_hospital_name}</td>
                  <td style={{ fontSize: '0.85rem' }}>{alert.address}</td>
                  <td>
                    {alert.ambulance_vehicle ? (
                      <span className="badge badge-success">
                        <Truck size={14} /> {alert.ambulance_vehicle} ({alert.ambulance_driver})
                      </span>
                    ) : (
                      <span className="badge badge-warning">Unassigned</span>
                    )}
                  </td>
                  <td>
                    <span className="badge badge-success">Accepted & Locked</span>
                  </td>
                  <td>
                    {!alert.ambulance_vehicle && (
                      <button onClick={() => handleOpenDispatchModal(alert)} className="btn btn-gold" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
                        <Truck size={16} /> Dispatch Ambulance
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dispatch Ambulance Selector Modal */}
      {selectedAlertForDispatch && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '480px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Dispatch Ambulance for #{selectedAlertForDispatch.id}</h3>
              <button onClick={() => setSelectedAlertForDispatch(null)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleDispatchSubmit}>
              <div className="form-group">
                <label className="form-label">Patient Location</label>
                <input type="text" disabled value={`${selectedAlertForDispatch.patient_name} (${selectedAlertForDispatch.address})`} className="form-input" />
              </div>

              <div className="form-group">
                <label className="form-label">Select Available Ambulance</label>
                <select value={selectedAmbulanceId} onChange={(e) => setSelectedAmbulanceId(e.target.value)} className="form-select">
                  {ambulances.filter(a => a.status === 'available').map(amb => (
                    <option key={amb.id} value={amb.id}>
                      {amb.vehicle_number} — Driver: {amb.driver_name} ({amb.hospital_name})
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn btn-gold" style={{ width: '100%' }}>
                <Truck size={18} /> Confirm Ambulance Dispatch
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SOSControlRoomPage;
