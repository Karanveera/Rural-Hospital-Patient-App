import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Phone, Mail, MapPin, Heart, AlertTriangle, Save } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';
import { useAuth } from '../../context/AuthContext';

const ProfilePage = () => {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Female');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [address, setAddress] = useState('');
  const [allergies, setAllergies] = useState('');
  const [conditions, setConditions] = useState('');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/api/patients/profile');
      if (res.data.user) {
        setName(res.data.user.name || '');
        setPhone(res.data.user.phone || '');
      }
      if (res.data.patient) {
        setAge(res.data.patient.age || '');
        setGender(res.data.patient.gender || 'Female');
        setBloodGroup(res.data.patient.blood_group || 'O+');
        setEmergencyName(res.data.patient.emergency_contact_name || '');
        setEmergencyPhone(res.data.patient.emergency_contact_phone || '');
        setAddress(res.data.patient.address || '');
        setAllergies(res.data.patient.allergies || '');
        setConditions(res.data.patient.medical_conditions || '');
      }
    } catch (err) {
      console.error('Fetch profile error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await axios.put('/api/patients/profile', {
        name,
        phone,
        age,
        gender,
        blood_group: bloodGroup,
        emergency_contact_name: emergencyName,
        emergency_contact_phone: emergencyPhone,
        address,
        allergies,
        medical_conditions: conditions
      });

      setMessage('Profile and emergency contact details updated successfully!');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile.');
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h2>Patient Profile & Vitals</h2>
        <p style={{ color: 'var(--ink-muted)' }}>Manage medical records, emergency contacts, and personal information</p>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      <form onSubmit={handleProfileSubmit} className="card">
        <h3 style={{ marginBottom: '1.2rem', paddingBottom: '0.6rem', borderBottom: '1px solid var(--border-light)' }}>
          Personal Details
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="form-input" />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="form-input" />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Age</label>
            <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="form-input" />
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

        <h3 style={{ margin: '1.5rem 0 1.2rem 0', paddingBottom: '0.6rem', borderBottom: '1px solid var(--border-light)' }}>
          Emergency Contact Protocol
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Emergency Contact Name</label>
            <input type="text" value={emergencyName} onChange={(e) => setEmergencyName(e.target.value)} placeholder="e.g. David Jenkins" className="form-input" />
          </div>

          <div className="form-group">
            <label className="form-label">Emergency Phone Number</label>
            <input type="tel" value={emergencyPhone} onChange={(e) => setEmergencyPhone(e.target.value)} placeholder="+1 555-9921" className="form-input" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Residential Address</label>
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="form-input" />
        </div>

        <h3 style={{ margin: '1.5rem 0 1.2rem 0', paddingBottom: '0.6rem', borderBottom: '1px solid var(--border-light)' }}>
          Medical Conditions & Allergies
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Known Allergies</label>
            <input type="text" value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="e.g. Penicillin, Peanuts" className="form-input" />
          </div>

          <div className="form-group">
            <label className="form-label">Pre-existing Conditions</label>
            <input type="text" value={conditions} onChange={(e) => setConditions(e.target.value)} placeholder="e.g. Mild Asthma, Hypertension" className="form-input" />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          <Save size={18} /> Save Profile Changes
        </button>
      </form>
    </div>
  );
};

export default ProfilePage;
