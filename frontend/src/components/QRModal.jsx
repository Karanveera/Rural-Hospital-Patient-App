import React from 'react';
import QRCode from 'react-qr-code';
import { X, QrCode, CheckCircle2 } from 'lucide-react';

const QRModal = ({ isOpen, onClose, appointment }) => {
  if (!isOpen || !appointment) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-content" style={{ textAlign: 'center', maxWidth: '440px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <QrCode size={22} style={{ color: 'var(--primary-teal)' }} /> Appointment Check-In QR
          </h3>
          <button onClick={onClose} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-hairline)', boxShadow: 'var(--shadow-sm)', display: 'inline-block', marginBottom: '1.2rem' }}>
          <QRCode
            value={appointment.qr_code_token || `HN-APT-${appointment.id}`}
            size={200}
            bgColor="#FFFFFF"
            fgColor="#0f5c4e"
            level="H"
          />
        </div>

        <div style={{ background: 'var(--primary-light)', padding: '0.8rem 1rem', borderRadius: 'var(--radius-sm)', color: 'var(--primary-teal)', fontWeight: 600, fontSize: '0.95rem', marginBottom: '1.2rem' }}>
          Token ID: {appointment.qr_code_token || `HN-APT-${appointment.id}`}
        </div>

        <div style={{ textAlign: 'left', fontSize: '0.9rem', color: 'var(--ink-muted)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
          <p><strong>Doctor:</strong> {appointment.doctor_name}</p>
          <p><strong>Hospital:</strong> {appointment.hospital_name}</p>
          <p><strong>Date & Time:</strong> {appointment.appointment_date} at {appointment.appointment_time}</p>
        </div>

        <button onClick={onClose} className="btn btn-primary" style={{ width: '100%' }}>
          <CheckCircle2 size={18} /> Done
        </button>
      </div>
    </div>
  );
};

export default QRModal;
