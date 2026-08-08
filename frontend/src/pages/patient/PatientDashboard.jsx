import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Calendar,
  FileText,
  Bot,
  ShoppingBag,
  AlertTriangle,
  QrCode,
  ArrowRight,
  Clock,
  CheckCircle2,
  Stethoscope,
  Heart
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import QRModal from '../../components/QRModal';

const PatientDashboard = ({ onOpenSOS }) => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQRAppointment, setSelectedQRAppointment] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [aptRes, recordsRes] = await Promise.all([
          axios.get('/api/appointments/list'),
          axios.get('/api/patients/medical-history')
        ]);
        setAppointments(aptRes.data || []);
        setMedicalRecords(recordsRes.data || []);
      } catch (err) {
        console.error('Error loading patient dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const upcomingAppointment = appointments.find(a => a.status === 'scheduled');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Welcome Banner */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #0b4a3f 0%, #0f5c4e 100%)', color: '#ffffff', border: 'none', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', position: 'relative', zIndex: 2 }}>
          <div>
            <span className="role-badge patient" style={{ background: 'rgba(255,255,255,0.15)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)', marginBottom: '0.6rem' }}>
              Patient Health Portal
            </span>
            <h1 style={{ color: '#ffffff', fontSize: '2.1rem', marginBottom: '0.4rem' }}>
              Welcome back, {user?.name || 'Sarah'}!
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.98rem' }}>
              Track your appointments, medical history, pharmacy orders, and consult AI specialist personas.
            </p>
          </div>

          <button onClick={onOpenSOS} className="btn btn-danger" style={{ padding: '0.8rem 1.4rem', fontWeight: 800 }}>
            <AlertTriangle size={20} /> EMERGENCY SOS
          </button>
        </div>
      </div>

      {/* Quick Action Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.2rem' }}>
        <Link to="/patient/appointments" className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'var(--primary-light)', color: 'var(--primary-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Calendar size={24} />
          </div>
          <div>
            <h4 style={{ color: 'var(--ink-main)' }}>Book Doctor</h4>
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.85rem' }}>Schedule & get QR pass</span>
          </div>
        </Link>

        <Link to="/patient/ai-consultation" className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'var(--accent-gold-light)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Bot size={24} />
          </div>
          <div>
            <h4 style={{ color: 'var(--ink-main)' }}>xAI Grok Consult</h4>
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.85rem' }}>5 Specialist Personas</span>
          </div>
        </Link>

        <Link to="/patient/pharmacy" className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: '#f3ebfc', color: '#6b3fa0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShoppingBag size={24} />
          </div>
          <div>
            <h4 style={{ color: 'var(--ink-main)' }}>Pharmacy Shop</h4>
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.85rem' }}>Order medicine online</span>
          </div>
        </Link>

        <Link to="/patient/history" className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: '#e6f0fa', color: '#1d4e89', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileText size={24} />
          </div>
          <div>
            <h4 style={{ color: 'var(--ink-main)' }}>Medical History</h4>
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.85rem' }}>Reports & prescriptions</span>
          </div>
        </Link>
      </div>

      {/* Main Grid: Upcoming Appointment & Medical Timeline */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
        {/* Upcoming Appointment Card */}
        <div className="card">
          <div className="card-header">
            <h3>Upcoming Appointment</h3>
            <Link to="/patient/appointments" style={{ fontSize: '0.88rem', fontWeight: 600 }}>View All</Link>
          </div>

          {upcomingAppointment ? (
            <div style={{ background: 'var(--paper-bg)', borderRadius: 'var(--radius-md)', padding: '1.25rem', border: '1px solid var(--border-hairline)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <h4 style={{ fontSize: '1.15rem', color: 'var(--primary-teal)', marginBottom: '0.2rem' }}>
                    {upcomingAppointment.doctor_name}
                  </h4>
                  <span className="badge badge-gold">{upcomingAppointment.doctor_specialization}</span>
                </div>
                <button
                  onClick={() => setSelectedQRAppointment(upcomingAppointment)}
                  className="btn btn-primary"
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                >
                  <QrCode size={16} /> QR Pass
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
                <p><strong>Hospital:</strong> {upcomingAppointment.hospital_name}</p>
                <p><strong>Date & Time:</strong> {upcomingAppointment.appointment_date} at {upcomingAppointment.appointment_time}</p>
                <p><strong>Notes:</strong> {upcomingAppointment.symptom_notes || 'Routine consultation'}</p>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--ink-muted)' }}>
              <Calendar size={36} style={{ color: 'var(--ink-subtle)', marginBottom: '0.5rem' }} />
              <p>No upcoming appointments scheduled.</p>
              <Link to="/patient/appointments" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                Book an Appointment
              </Link>
            </div>
          )}
        </div>

        {/* Recent Medical Reports */}
        <div className="card">
          <div className="card-header">
            <h3>Recent Medical Records</h3>
            <Link to="/patient/history" style={{ fontSize: '0.88rem', fontWeight: 600 }}>Full Timeline</Link>
          </div>

          {medicalRecords.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {medicalRecords.slice(0, 3).map((rec) => (
                <div key={rec.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--border-light)' }}>
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.95rem' }}>{rec.title}</strong>
                    <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>{rec.doctor_name} • {rec.record_date}</span>
                  </div>
                  <span className="badge badge-success">Available</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>No medical records uploaded yet.</p>
          )}
        </div>
      </div>

      <QRModal
        isOpen={!!selectedQRAppointment}
        onClose={() => setSelectedQRAppointment(null)}
        appointment={selectedQRAppointment}
      />
    </div>
  );
};

export default PatientDashboard;
