import React, { useState } from 'react';
import axios from 'axios';
import { X, Mail, KeyRound, CheckCircle } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const ForgotPasswordModal = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1); // 1: Send OTP, 2: Enter OTP & New Password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await axios.post('/api/auth/forgot-password', { email });
      setMessage(res.data.message);
      if (res.data.simulatedOtp) {
        setSimulatedOtp(res.data.simulatedOtp);
        setOtp(res.data.simulatedOtp); // Auto-fill for testing ease
      }
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await axios.post('/api/auth/reset-password', { email, otp, newPassword });
      setMessage(res.data.message);
      setTimeout(() => {
        onClose();
        setStep(1);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content" style={{ maxWidth: '460px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <KeyRound size={22} style={{ color: 'var(--primary-teal)' }} /> Reset Account Password
          </h3>
          <button onClick={onClose} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
            <X size={20} />
          </button>
        </div>

        <AlertMessage type="error" message={error} onClose={() => setError('')} />
        <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

        {step === 1 ? (
          <form onSubmit={handleSendOtp}>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', marginBottom: '1.2rem' }}>
              Enter your registered email address to receive a 6-digit verification OTP code.
            </p>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--ink-subtle)' }} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. patient@healnova.com"
                  className="form-input"
                  style={{ paddingLeft: '2.4rem' }}
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
              {loading ? 'Sending OTP...' : 'Send OTP Verification Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            {simulatedOtp && (
              <div className="badge badge-gold" style={{ width: '100%', justifyContent: 'center', padding: '0.6rem', marginBottom: '1rem' }}>
                DEMO TEST OTP CODE: <strong>{simulatedOtp}</strong>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">6-Digit OTP Code</label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="form-input"
                style={{ textAlign: 'center', letterSpacing: '4px', fontSize: '1.2rem', fontWeight: 700 }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="form-input"
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
              {loading ? 'Resetting Password...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
