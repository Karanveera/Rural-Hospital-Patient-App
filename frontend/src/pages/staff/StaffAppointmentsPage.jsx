import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { QrCode, CheckCircle, Search, AlertCircle, Calendar } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const StaffAppointmentsPage = () => {
  const [qrToken, setQrToken] = useState('');
  const [verifiedAppointment, setVerifiedAppointment] = useState(null);
  const [appointmentsList, setAppointmentsList] = useState([]);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await axios.get('/api/appointments/list');
      setAppointmentsList(res.data || []);
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  const handleVerifyQR = async (e) => {
    e.preventDefault();
    if (!qrToken.trim()) return;

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await axios.post('/api/appointments/verify-qr', {
        qr_code_token: qrToken.trim()
      });
      setMessage(res.data.message);
      setVerifiedAppointment(res.data.appointment);
      setQrToken('');
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid or unrecognized QR token.');
      setVerifiedAppointment(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div>
        <h2>Appointment Check-In & QR Verification Scanner</h2>
        <p style={{ color: 'var(--ink-muted)' }}>Scan patient QR pass tokens to verify appointments and mark check-in status</p>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      {/* QR Token Input Scanner Card */}
      <div className="card" style={{ borderTop: '4px solid var(--role-staff)' }}>
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <QrCode size={24} style={{ color: '#1d4e89' }} /> Scan or Enter QR Check-In Pass
        </h3>

        <form onSubmit={handleVerifyQR} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            required
            value={qrToken}
            onChange={(e) => setQrToken(e.target.value)}
            placeholder="e.g. HN-APT-89421"
            className="form-input"
            style={{ flex: 1, minWidth: '240px', fontSize: '1.1rem', letterSpacing: '1px', fontWeight: 600 }}
          />

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '0.75rem 1.8rem' }}>
            {loading ? 'Verifying...' : 'Verify Patient Pass'}
          </button>
        </form>
      </div>

      {/* Verified Appointment Details Box */}
      {verifiedAppointment && (
        <div className="card" style={{ background: '#e6f7ed', border: '1px solid rgba(30, 126, 68, 0.4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: '#1e7e44', marginBottom: '0.8rem' }}>
            <CheckCircle size={28} />
            <h3 style={{ color: '#1e7e44' }}>CHECK-IN VERIFIED</h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.95rem' }}>
            <div>
              <strong>Patient Name:</strong> {verifiedAppointment.patient_name}
            </div>
            <div>
              <strong>Doctor:</strong> {verifiedAppointment.doctor_name}
            </div>
            <div>
              <strong>Hospital:</strong> {verifiedAppointment.hospital_name}
            </div>
            <div>
              <strong>Scheduled Slot:</strong> {verifiedAppointment.appointment_date} ({verifiedAppointment.appointment_time})
            </div>
          </div>
        </div>
      )}

      {/* Today's Appointments Data Table */}
      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>All Hospital Scheduled Appointments</h3>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date & Time</th>
                <th>QR Token</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointmentsList.map(apt => (
                <tr key={apt.id}>
                  <td style={{ fontWeight: 600 }}>{apt.patient_name}</td>
                  <td>{apt.doctor_name}</td>
                  <td>{apt.appointment_date} at {apt.appointment_time}</td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{apt.qr_code_token}</td>
                  <td>
                    <span className={`badge ${apt.status === 'checked_in' ? 'badge-success' : apt.status === 'scheduled' ? 'badge-warning' : 'badge-danger'}`}>
                      {apt.status}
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

export default StaffAppointmentsPage;
