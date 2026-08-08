import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, Mail, Lock, User, Phone, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ECGPulseAccent from '../../components/ECGPulseAccent';
import AlertMessage from '../../components/AlertMessage';

const RegisterPage = () => {
  const [role, setRole] = useState('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Female');
  const [bloodGroup, setBloodGroup] = useState('O+');

  // Ambulance Driver License state
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licensePhoto, setLicensePhoto] = useState('https://images.unsplash.com/photo-1544717305-2782549b5136?w=400');
  const [vehicleNumber, setVehicleNumber] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name,
        email,
        phone,
        password,
        role,
        age,
        gender,
        blood_group: bloodGroup,
        license_number: licenseNumber,
        license_photo: licensePhoto,
        vehicle_number: vehicleNumber
      };
      const res = await register(payload);
      navigate(`/${res.user.role}/dashboard`);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-split-card">
        {/* Left Side: Form */}
        <div className="auth-form-side">
          <div style={{ marginBottom: '1.2rem' }}>
            <div className="brand-logo" style={{ marginBottom: '0.5rem' }}>
              <span className="brand-icon"><Activity size={22} /></span>
              <span>Heal<span style={{ color: 'var(--accent-gold)' }}>Nova</span></span>
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>Create Account</h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
              Register for your personalized portal
            </p>
          </div>

          {/* Role Tabs */}
          <div className="role-tabs" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
            <button
              type="button"
              className={`role-tab ${role === 'patient' ? 'active' : ''}`}
              onClick={() => setRole('patient')}
            >
              Patient
            </button>
            <button
              type="button"
              className={`role-tab ${role === 'staff' ? 'active' : ''}`}
              onClick={() => setRole('staff')}
            >
              Staff
            </button>
            <button
              type="button"
              className={`role-tab ${role === 'pharmacy' ? 'active' : ''}`}
              onClick={() => setRole('pharmacy')}
            >
              Pharmacy
            </button>
            <button
              type="button"
              className={`role-tab ${role === 'ambulance' ? 'active' : ''}`}
              onClick={() => setRole('ambulance')}
            >
              Ambulance
            </button>
            <button
              type="button"
              className={`role-tab ${role === 'admin' ? 'active' : ''}`}
              onClick={() => setRole('admin')}
            >
              Admin
            </button>
          </div>

          <AlertMessage type="error" message={error} onClose={() => setError('')} />

          <form onSubmit={handleRegisterSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name / Driver Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Robert Miller"
                className="form-input"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555-0911"
                  className="form-input"
                />
              </div>
            </div>

            {/* AI Driving License Verification Section for Ambulance Role */}
            {role === 'ambulance' && (
              <div style={{ background: '#fcf8f8', border: '1px solid rgba(217, 56, 56, 0.3)', borderRadius: 'var(--radius-md)', padding: '1rem', marginBottom: '1.2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                  <strong style={{ color: '#d93838', fontSize: '0.92rem' }}>AI DRIVING LICENSE INSPECTOR</strong>
                  <span className="badge badge-danger" style={{ fontSize: '0.75rem' }}>AI Verification Required</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                  <div className="form-group">
                    <label className="form-label">Driving License Number</label>
                    <input
                      type="text"
                      required
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      placeholder="e.g. DL-CA-992184"
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Ambulance Vehicle No.</label>
                    <input
                      type="text"
                      required
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                      placeholder="e.g. AMB-HN-101"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">License Document Photo (URL)</label>
                  <input
                    type="url"
                    required
                    value={licensePhoto}
                    onChange={(e) => setLicensePhoto(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-1544717305..."
                    className="form-input"
                  />
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)', display: 'block', marginTop: '0.3rem' }}>
                    The AI agent will analyze this license photo for authenticity and check for existing duplicate licenses.
                  </span>
                </div>
              </div>
            )}

            {/* Extra fields if registering as Patient */}
            {role === 'patient' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.6rem' }}>
                <div className="form-group">
                  <label className="form-label">Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="28"
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select value={gender} onChange={(e) => setGender(e.target.value)} className="form-select">
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Blood Group</label>
                  <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="form-select">
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                  </select>
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="form-input"
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '0.8rem' }}>
              {loading ? 'Creating Account...' : `Register as ${role.toUpperCase()}`} <ArrowRight size={18} />
            </button>
          </form>

          <p style={{ marginTop: '1.2rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
            Already registered? <Link to="/login" style={{ fontWeight: 600 }}>Log In</Link>
          </p>
        </div>

        {/* Right Side: Hero Panel */}
        <div className="auth-hero-side">
          <div>
            <span className="role-badge" style={{ background: 'rgba(255,255,255,0.15)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)', marginBottom: '1.5rem' }}>
              Instant Activation
            </span>
            <h2 style={{ color: '#ffffff', fontSize: '2rem', marginBottom: '1rem', lineHeight: '1.25' }}>
              Join the Next Generation Care Platform
            </h2>
            <p style={{ opacity: 0.9, lineHeight: '1.6', fontSize: '0.95rem' }}>
              Access doctor schedules, emergency SOS dispatch, xAI Grok symptom triage, and medical records instantly.
            </p>
          </div>

          <ECGPulseAccent width="100%" height="45" />

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '1.2rem', display: 'flex', gap: '1.5rem', opacity: 0.85, fontSize: '0.82rem' }}>
            <span>• Encrypted Data Storage</span>
            <span>• Instant Access Pass</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
