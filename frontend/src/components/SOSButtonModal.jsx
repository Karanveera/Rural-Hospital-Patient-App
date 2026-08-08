import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, MapPin, PhoneCall, ShieldAlert, CheckCircle, X, Truck, Clock, Navigation } from 'lucide-react';

const SOSButtonModal = ({ isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [sosResponse, setSosResponse] = useState(null);
  const [liveStatus, setLiveStatus] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let interval = null;
    if (sosResponse?.alert_id) {
      // Poll real-time SOS status every 3 seconds
      interval = setInterval(async () => {
        try {
          const res = await axios.get(`/api/patients/sos/status/${sosResponse.alert_id}`);
          setLiveStatus(res.data);
        } catch (err) {
          console.warn('Status poll error:', err);
        }
      }, 3000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [sosResponse]);

  if (!isOpen) return null;

  const triggerEmergencySOS = () => {
    setLoading(true);
    setError(null);

    const handleSendLocation = async (lat, lng, addr) => {
      try {
        const res = await axios.post('/api/patients/sos', {
          latitude: lat,
          longitude: lng,
          address: addr
        });
        setSosResponse(res.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to dispatch SOS alert.');
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          handleSendLocation(latitude, longitude, 'Real-Time GPS Location');
        },
        (geoErr) => {
          console.warn('Geolocation fallback activated:', geoErr.message);
          handleSendLocation(37.7749, -122.4194, 'San Francisco Metro (Geo Fallback)');
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    } else {
      handleSendLocation(37.7749, -122.4194, 'Metro Area (Geo Fallback)');
    }
  };

  const handleCloseModal = () => {
    setSosResponse(null);
    setLiveStatus(null);
    onClose();
  };

  const currentAlert = liveStatus?.alert || sosResponse;

  return (
    <div className="modal-backdrop">
      <div className="modal-content" style={{ borderColor: '#d93838', maxWidth: '620px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ color: '#d93838', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <AlertTriangle size={28} /> Emergency SOS Dispatch System
          </h2>
          <button onClick={handleCloseModal} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
            <X size={20} />
          </button>
        </div>

        {!sosResponse ? (
          <div>
            <p style={{ color: 'var(--ink-muted)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
              Clicking the Emergency SOS button will broadcast an urgent emergency alert to all affiliated hospital portals, notify local emergency services, and locate the nearest available ambulances based on your real-time GPS coordinates.
            </p>

            {error && (
              <div style={{ background: '#fde8e8', color: '#c82323', padding: '0.8rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontWeight: 500 }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', padding: '1rem 0' }}>
              <button
                onClick={triggerEmergencySOS}
                disabled={loading}
                className="btn btn-danger"
                style={{
                  width: '180px',
                  height: '180px',
                  borderRadius: '50%',
                  fontSize: '1.3rem',
                  fontWeight: 800,
                  boxShadow: '0 0 35px rgba(217, 56, 56, 0.45)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  animation: 'pulse 1.8s infinite'
                }}
              >
                <ShieldAlert size={48} />
                {loading ? 'DISPATCHING...' : 'DISPATCH SOS'}
              </button>
              <span style={{ fontSize: '0.85rem', color: 'var(--ink-subtle)' }}>Touch or click to activate emergency protocol</span>
            </div>

            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-around', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <PhoneCall size={16} /> Hotline: 911 / 1-800-HEAL-NOW
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <MapPin size={16} /> GPS Auto-Matching Active
              </span>
            </div>
          </div>
        ) : (
          <div>
            {/* Status Tracker Stepper */}
            <div style={{ background: '#f8fdfa', border: '1px solid rgba(30, 126, 68, 0.3)', borderRadius: 'var(--radius-md)', padding: '1.2rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#1e7e44', marginBottom: '0.8rem' }}>
                <CheckCircle size={24} />
                <h3 style={{ color: '#1e7e44', margin: 0 }}>EMERGENCY BROADCAST ACTIVE</h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', textAlig: 'center', fontSize: '0.82rem' }}>
                <div style={{ padding: '0.5rem', background: '#e6f7ed', borderRadius: 'var(--radius-sm)', fontWeight: 600, color: '#1e7e44' }}>
                  1. Alert Broadcasted
                </div>
                <div style={{ padding: '0.5rem', background: currentAlert?.accepted_by_hospital_name ? '#e6f7ed' : '#fff8e6', borderRadius: 'var(--radius-sm)', fontWeight: 600, color: currentAlert?.accepted_by_hospital_name ? '#1e7e44' : '#b87c00' }}>
                  {currentAlert?.accepted_by_hospital_name ? `2. Accepted by ${currentAlert.accepted_by_hospital_name}` : '2. Awaiting Hospital Claim'}
                </div>
                <div style={{ padding: '0.5rem', background: liveStatus?.ambulance ? '#e6f7ed' : '#f4f6f4', borderRadius: 'var(--radius-sm)', fontWeight: 600, color: liveStatus?.ambulance ? '#1e7e44' : 'var(--ink-subtle)' }}>
                  {liveStatus?.ambulance ? `3. Ambulance Dispatched` : '3. Ambulance Standby'}
                </div>
              </div>
            </div>

            {/* Dispatched Ambulance Notification Box */}
            {liveStatus?.ambulance && (
              <div style={{ background: 'var(--primary-light)', border: '1px solid var(--primary-teal)', borderRadius: 'var(--radius-md)', padding: '1rem', marginBottom: '1.5rem' }}>
                <h4 style={{ color: 'var(--primary-teal)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Truck size={20} /> Ambulance En-Route
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.9rem' }}>
                  <p><strong>Vehicle:</strong> {liveStatus.ambulance.vehicle_number}</p>
                  <p><strong>Driver:</strong> {liveStatus.ambulance.driver_name}</p>
                  <p><strong>Hospital:</strong> {liveStatus.ambulance.hospital_name}</p>
                  <p style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <PhoneCall size={14} style={{ color: 'var(--accent-gold)' }} />
                    <a href={`tel:${liveStatus.ambulance.driver_phone}`} style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>
                      Call Driver: {liveStatus.ambulance.driver_phone}
                    </a>
                  </p>
                </div>
              </div>
            )}

            {/* Nearest Available Ambulances Section */}
            <h4 style={{ marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Navigation size={18} style={{ color: 'var(--primary-teal)' }} /> Nearest Available Ambulance Fleet
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
              {sosResponse.nearest_ambulances?.map(amb => (
                <div key={amb.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: 'var(--paper-bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)' }}>
                  <div>
                    <strong style={{ fontSize: '0.95rem', display: 'block' }}>{amb.vehicle_number} ({amb.hospital_name})</strong>
                    <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>Driver: {amb.driver_name}</span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span className="badge badge-gold" style={{ display: 'inline-flex', marginBottom: '0.2rem' }}>
                      <Clock size={12} /> ETA ~{amb.eta_minutes} mins ({amb.distance_km} km away)
                    </span>
                    <a
                      href={`tel:${amb.driver_phone}`}
                      className="btn btn-secondary"
                      style={{ display: 'block', padding: '0.25rem 0.6rem', fontSize: '0.8rem' }}
                    >
                      <PhoneCall size={12} /> {amb.driver_phone}
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={handleCloseModal} className="btn btn-primary" style={{ width: '100%' }}>
              Close Window (Tracking Active)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SOSButtonModal;
