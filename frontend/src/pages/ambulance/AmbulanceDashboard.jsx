import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Truck, ShieldAlert, PhoneCall, MapPin, CheckCircle, Navigation, Clock, ShieldCheck, Activity } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';
import { useAuth } from '../../context/AuthContext';

const AmbulanceDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [dispatches, setDispatches] = useState([]);
  const [dutyStatus, setDutyStatus] = useState('available');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [profRes, dispRes] = await Promise.all([
        axios.get('/api/ambulance/profile'),
        axios.get('/api/ambulance/my-dispatches')
      ]);
      setProfile(profRes.data || {});
      setDispatches(dispRes.data || []);
      if (profRes.data?.status) {
        setDutyStatus(profRes.data.status);
      }
    } catch (err) {
      console.error('Fetch ambulance error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    setError('');
    setMessage('');

    try {
      const res = await axios.put('/api/ambulance/duty-status', {
        status: newStatus,
        latitude: 37.7752,
        longitude: -122.4190
      });
      setDutyStatus(newStatus);
      setMessage(res.data.message);
      fetchData();
    } catch (err) {
      setError('Failed to update duty status.');
    }
  };

  const activeDispatches = dispatches.filter(d => d.dispatched_ambulance_id === profile?.id || d.status === 'accepted');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header Banner with Emergency Red Accent */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #a81c1c 0%, #d93838 100%)', color: '#ffffff', border: 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="role-badge ambulance" style={{ background: 'rgba(255,255,255,0.18)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)', marginBottom: '0.6rem' }}>
              Ambulance Driver Command Portal
            </span>
            <h1 style={{ color: '#ffffff', fontSize: '2.1rem', marginBottom: '0.4rem' }}>
              {user?.name || 'Unit 101'} — {profile?.vehicle_number || 'AMB-HN-101'}
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.98rem' }}>
              Real-time emergency dispatching, patient GPS navigation, and duty status controls.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.25)', padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-md)' }}>
            <ShieldCheck size={24} style={{ color: '#4caf50' }} />
            <div>
              <strong style={{ display: 'block', fontSize: '0.85rem' }}>AI LICENSE VERIFIED</strong>
              <span style={{ fontSize: '0.78rem', opacity: 0.85 }}>License #{profile?.license_number || 'DL-CA-992184'}</span>
            </div>
          </div>
        </div>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      {/* Duty Status Selector Bar */}
      <div className="card" style={{ padding: '1.2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ marginBottom: '0.2rem' }}>Vehicle Duty Status</h3>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>Update your availability for live dispatch algorithms</p>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              onClick={() => handleUpdateStatus('available')}
              className={`btn ${dutyStatus === 'available' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ background: dutyStatus === 'available' ? '#1e7e44' : undefined }}
            >
              <CheckCircle size={16} /> Available on Standby
            </button>

            <button
              onClick={() => handleUpdateStatus('dispatched')}
              className={`btn ${dutyStatus === 'dispatched' ? 'btn-gold' : 'btn-secondary'}`}
            >
              <Truck size={16} /> En-Route to Emergency
            </button>

            <button
              onClick={() => handleUpdateStatus('on_site')}
              className={`btn ${dutyStatus === 'on_site' ? 'btn-danger' : 'btn-secondary'}`}
            >
              <MapPin size={16} /> On-Site / Patient Pickup
            </button>
          </div>
        </div>
      </div>

      {/* Active Emergency SOS Dispatches */}
      <div>
        <h3 style={{ marginBottom: '1rem', color: '#d93838', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldAlert size={24} /> Active Emergency SOS Dispatch Assignments
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
          {activeDispatches.map(disp => (
            <div key={disp.id} className="card" style={{ border: '2px solid #d93838', borderTop: '6px solid #d93838' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.8rem' }}>
                <div>
                  <span className="badge badge-danger" style={{ marginBottom: '0.3rem' }}>
                    SOS ALERT #{disp.id}
                  </span>
                  <h4 style={{ fontSize: '1.25rem', color: 'var(--ink-main)' }}>{disp.patient_name}</h4>
                </div>
                <a
                  href={`tel:${disp.patient_phone || disp.emergency_contact_phone}`}
                  className="btn btn-gold"
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                >
                  <PhoneCall size={16} /> Call Patient
                </a>
              </div>

              <div style={{ fontSize: '0.92rem', color: 'var(--ink-muted)', display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1.2rem', background: 'var(--paper-bg)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                <p><strong>Phone:</strong> {disp.patient_phone || 'N/A'}</p>
                <p><strong>Pickup Address:</strong> {disp.address}</p>
                <p><strong>GPS Coordinates:</strong> Lat {disp.latitude}, Lng {disp.longitude}</p>
                <p><strong>Known Allergies:</strong> {disp.allergies || 'None reported'}</p>
                <p><strong>Medical Conditions:</strong> {disp.medical_conditions || 'None reported'}</p>
                <p style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                  <strong>Emergency Contact:</strong> {disp.emergency_contact_name} ({disp.emergency_contact_phone})
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <a
                  href={`https://maps.google.com/?q=${disp.latitude},${disp.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                  style={{ width: '100%', textAlig: 'center' }}
                >
                  <Navigation size={18} /> Open GPS Map Navigation
                </a>
              </div>
            </div>
          ))}

          {activeDispatches.length === 0 && (
            <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--ink-muted)' }}>
              <Truck size={48} style={{ color: 'var(--ink-subtle)', marginBottom: '0.8rem' }} />
              <p>No active emergency SOS dispatches assigned to your unit.</p>
              <span style={{ fontSize: '0.85rem', color: 'var(--ink-subtle)' }}>Stay on standby. Nearby SOS dispatches will appear here automatically.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AmbulanceDashboard;
