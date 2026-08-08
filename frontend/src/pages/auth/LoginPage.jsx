import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Activity, Mail, Lock, ArrowRight, Chrome, ShieldAlert, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ECGPulseAccent from '../../components/ECGPulseAccent';
import AlertMessage from '../../components/AlertMessage';
import ForgotPasswordModal from './ForgotPasswordModal';

const LoginPage = () => {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') || 'patient';

  const [selectedRole, setSelectedRole] = useState(defaultRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password, selectedRole);
      navigate(`/${res.user.role}/dashboard`);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await loginWithGoogle({
        email: 'google.patient@healnova.com',
        name: 'Sarah Jenkins (Google)',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'
      });
      navigate('/patient/dashboard');
    } catch (err) {
      setError('Google login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-split-card">
        {/* Left Side: Form */}
        <div className="auth-form-side">
          <div style={{ marginBottom: '1.5rem' }}>
            <div className="brand-logo" style={{ marginBottom: '0.6rem' }}>
              <span className="brand-icon"><Activity size={22} /></span>
              <span>Heal<span style={{ color: 'var(--accent-gold)' }}>Nova</span></span>
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.3rem' }}>Access Your Portal</h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              Select your role below to log into HealNova
            </p>
          </div>

          {/* Role Selection Tabs */}
          <div className="role-tabs" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
            <button
              type="button"
              className={`role-tab ${selectedRole === 'patient' ? 'active' : ''}`}
              onClick={() => setSelectedRole('patient')}
            >
              Patient
            </button>
            <button
              type="button"
              className={`role-tab ${selectedRole === 'staff' ? 'active' : ''}`}
              onClick={() => setSelectedRole('staff')}
            >
              Staff
            </button>
            <button
              type="button"
              className={`role-tab ${selectedRole === 'pharmacy' ? 'active' : ''}`}
              onClick={() => setSelectedRole('pharmacy')}
            >
              Pharmacy
            </button>
            <button
              type="button"
              className={`role-tab ${selectedRole === 'ambulance' ? 'active' : ''}`}
              onClick={() => setSelectedRole('ambulance')}
            >
              Ambulance
            </button>
            <button
              type="button"
              className={`role-tab ${selectedRole === 'admin' ? 'active' : ''}`}
              onClick={() => setSelectedRole('admin')}
            >
              Admin
            </button>
          </div>

          <AlertMessage type="error" message={error} onClose={() => setError('')} />

          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--ink-subtle)' }} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={`e.g. ${selectedRole}@healnova.com`}
                  className="form-input"
                  style={{ paddingLeft: '2.4rem' }}
                />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Password</label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  style={{ fontSize: '0.82rem', color: 'var(--primary-teal)', fontWeight: 600 }}
                >
                  Forgot Password?
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--ink-subtle)' }} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="form-input"
                  style={{ paddingLeft: '2.4rem' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.8rem', marginTop: '0.5rem' }}
            >
              {loading ? 'Authenticating...' : `Log In to ${selectedRole.toUpperCase()} Portal`} <ArrowRight size={18} />
            </button>
          </form>

          {/* Google OAuth Login for Patients */}
          {selectedRole === 'patient' && (
            <div style={{ marginTop: '1.2rem', textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', margin: '1rem 0' }}>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-hairline)' }}></div>
                <span style={{ padding: '0 0.8rem', fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>OR SIGN IN WITH</span>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-hairline)' }}></div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="btn btn-secondary"
                style={{ width: '100%', gap: '0.6rem' }}
              >
                <Chrome size={18} style={{ color: '#4285F4' }} /> Continue with Google
              </button>
            </div>
          )}

          {/* Demo Autofill Shortcut Pills */}
          <div style={{ marginTop: '1.8rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-subtle)', display: 'block', marginBottom: '0.5rem' }}>
              QUICK DEMO ACCOUNTS (Password: Password123!):
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <button onClick={() => { setSelectedRole('patient'); handleDemoFill('patient@healnova.com'); }} className="badge badge-gold" style={{ cursor: 'pointer' }}>
                Patient Demo
              </button>
              <button onClick={() => { setSelectedRole('staff'); handleDemoFill('staff@healnova.com'); }} className="badge badge-gold" style={{ cursor: 'pointer' }}>
                Staff Demo
              </button>
              <button onClick={() => { setSelectedRole('ambulance'); handleDemoFill('ambulance@healnova.com'); }} className="badge badge-danger" style={{ cursor: 'pointer' }}>
                Ambulance Demo
              </button>
              <button onClick={() => { setSelectedRole('pharmacy'); handleDemoFill('pharmacy@healnova.com'); }} className="badge badge-gold" style={{ cursor: 'pointer' }}>
                Pharmacy Demo
              </button>
              <button onClick={() => { setSelectedRole('admin'); handleDemoFill('admin@healnova.com'); }} className="badge badge-gold" style={{ cursor: 'pointer' }}>
                Admin Demo
              </button>
            </div>
          </div>

          <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
            Don't have an account? <Link to="/register" style={{ fontWeight: 600 }}>Register Now</Link>
          </p>
        </div>

        {/* Right Side: Branded Gradient Hero Panel */}
        <div className="auth-hero-side">
          <div>
            <span className="role-badge" style={{ background: 'rgba(255,255,255,0.15)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)', marginBottom: '1.5rem' }}>
              HealNova Medical Portal
            </span>
            <h2 style={{ color: '#ffffff', fontSize: '2rem', marginBottom: '1rem', lineHeight: '1.25' }}>
              Connected Healthcare Intelligence
            </h2>
            <p style={{ opacity: 0.9, lineHeight: '1.6', fontSize: '0.95rem' }}>
              Seamless appointments with QR passes, instant xAI Grok symptom consultations, hospital admission tracking, and stock-in pharmacy billing.
            </p>
          </div>

          {/* Signature ECG Stroke Motif */}
          <ECGPulseAccent width="100%" height="45" />

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '1.2rem', display: 'flex', gap: '1.5rem', opacity: 0.85, fontSize: '0.82rem' }}>
            <span>• 100% HIPAA Secure</span>
            <span>• xAI Grok-4 Powered</span>
            <span>• Geolocation SOS Dispatch</span>
          </div>
        </div>
      </div>

      <ForgotPasswordModal isOpen={showForgotModal} onClose={() => setShowForgotModal(false)} />
    </div>
  );
};

export default LoginPage;
