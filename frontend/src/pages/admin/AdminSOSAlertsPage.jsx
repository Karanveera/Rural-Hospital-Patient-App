import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldAlert, Truck, MapPin, CheckCircle, Clock } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const AdminSOSAlertsPage = () => {
  const [alerts, setAlerts] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [alertsRes, ambRes] = await Promise.all([
        axios.get('/api/admin/sos-alerts'),
        axios.get('/api/admin/ambulances')
      ]);
      setAlerts(alertsRes.data || []);
      setAmbulances(ambRes.data || []);
    } catch (err) {
      console.error('Fetch admin SOS data error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <ShieldAlert size={28} style={{ color: '#d93838' }} /> Emergency SOS Log & Ambulance Fleet Overseer
        </h2>
        <p style={{ color: 'var(--ink-muted)' }}>Platform-wide monitoring of emergency dispatches, hospital claims, and live ambulance fleet</p>
      </div>

      {/* Ambulances Fleet Table */}
      <div className="card">
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Truck size={22} style={{ color: 'var(--primary-teal)' }} /> Ambulance Fleet Live Tracker
        </h3>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Vehicle No.</th>
                <th>Affiliated Hospital</th>
                <th>Driver Name</th>
                <th>Driver Phone</th>
                <th>Current GPS Coordinates</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {ambulances.map(amb => (
                <tr key={amb.id}>
                  <td style={{ fontWeight: 700, fontFamily: 'monospace' }}>{amb.vehicle_number}</td>
                  <td>{amb.hospital_name}</td>
                  <td style={{ fontWeight: 600 }}>{amb.driver_name}</td>
                  <td>{amb.driver_phone}</td>
                  <td style={{ fontSize: '0.85rem' }}>Lat {amb.current_lat}, Lng {amb.current_lng}</td>
                  <td>
                    <span className={`badge ${amb.status === 'available' ? 'badge-success' : 'badge-danger'}`}>
                      {amb.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Emergency SOS Alerts Table */}
      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Emergency SOS Log</h3>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Location</th>
                <th>Triggered Date/Time</th>
                <th>Accepted Hospital</th>
                <th>Assigned Ambulance</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map(a => (
                <tr key={a.id}>
                  <td>#{a.id}</td>
                  <td style={{ fontWeight: 600 }}>
                    {a.patient_name}
                    <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{a.patient_phone}</span>
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>{a.address}</td>
                  <td>{a.created_at ? a.created_at.replace('T', ' ').substring(0, 16) : 'N/A'}</td>
                  <td style={{ fontWeight: 600, color: 'var(--primary-teal)' }}>{a.accepted_by_hospital_name || 'Unclaimed'}</td>
                  <td>{a.ambulance_vehicle ? `${a.ambulance_vehicle} (${a.ambulance_driver})` : 'Unassigned'}</td>
                  <td>
                    <span className={`badge ${a.status === 'accepted' ? 'badge-success' : a.status === 'broadcasted' ? 'badge-danger' : 'badge-gold'}`}>
                      {a.status}
                    </span>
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

export default AdminSOSAlertsPage;
