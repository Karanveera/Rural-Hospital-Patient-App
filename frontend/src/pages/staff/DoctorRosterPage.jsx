import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Stethoscope, Plus, Edit, Calendar, Clock, DollarSign, XCircle } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const DoctorRosterPage = () => {
  const [roster, setRoster] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('Cardiology');
  const [qualification, setQualification] = useState('MD');
  const [experienceYears, setExperienceYears] = useState(5);
  const [hospitalId, setHospitalId] = useState(1);
  const [availableDays, setAvailableDays] = useState('Mon, Wed, Fri');
  const [shiftTiming, setShiftTiming] = useState('09:00 AM - 05:00 PM');
  const [consultationFee, setConsultationFee] = useState(100);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rosterRes, hospRes] = await Promise.all([
        axios.get('/api/staff/roster'),
        axios.get('/api/appointments/hospitals')
      ]);
      setRoster(rosterRes.data || []);
      setHospitals(hospRes.data || []);
    } catch (err) {
      console.error('Fetch roster error:', err);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await axios.post('/api/staff/roster', {
        name,
        specialization,
        qualification,
        experience_years: experienceYears,
        hospital_id: hospitalId,
        available_days: availableDays,
        shift_timing: shiftTiming,
        consultation_fee: consultationFee
      });

      setMessage('Doctor added to roster successfully!');
      setShowAddModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add doctor.');
    }
  };

  const handleEditOpen = (doc) => {
    setSelectedDoctor(doc);
    setAvailableDays(doc.available_days || 'Mon-Fri');
    setShiftTiming(doc.shift_timing || '09:00 AM - 05:00 PM');
    setConsultationFee(doc.consultation_fee || 100);
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await axios.put(`/api/staff/roster/${selectedDoctor.id}`, {
        available_days: availableDays,
        shift_timing: shiftTiming,
        consultation_fee: consultationFee
      });

      setMessage('Doctor shift schedule updated!');
      setShowEditModal(false);
      fetchData();
    } catch (err) {
      setError('Failed to update roster.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Doctor Roster & Shift Schedules</h2>
          <p style={{ color: 'var(--ink-muted)' }}>Manage hospital medical staff availability, shifts, and consultation fees</p>
        </div>

        <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
          <Plus size={18} /> Add Doctor to Roster
        </button>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Doctor Name</th>
                <th>Specialization</th>
                <th>Hospital</th>
                <th>Shift Schedule</th>
                <th>Available Days</th>
                <th>Fee</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {roster.map(doc => (
                <tr key={doc.id}>
                  <td style={{ fontWeight: 600 }}>{doc.name}</td>
                  <td><span className="badge badge-gold">{doc.specialization}</span></td>
                  <td>{doc.hospital_name}</td>
                  <td>{doc.shift_timing}</td>
                  <td>{doc.available_days}</td>
                  <td style={{ fontWeight: 700 }}>${doc.consultation_fee}</td>
                  <td>
                    <button onClick={() => handleEditOpen(doc)} className="btn btn-secondary" style={{ padding: '0.3rem 0.7rem', fontSize: '0.82rem' }}>
                      <Edit size={16} /> Edit Shift
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '540px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Add Doctor to Roster</h3>
              <button onClick={() => setShowAddModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label className="form-label">Doctor Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Dr. Jane Doe" className="form-input" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div className="form-group">
                  <label className="form-label">Specialization</label>
                  <select value={specialization} onChange={(e) => setSpecialization(e.target.value)} className="form-select">
                    <option value="Cardiology">Cardiology</option>
                    <option value="Dermatology">Dermatology</option>
                    <option value="General Physician">General Physician</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Pediatrics">Pediatrics</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Hospital</label>
                  <select value={hospitalId} onChange={(e) => setHospitalId(e.target.value)} className="form-select">
                    {hospitals.map(h => (
                      <option key={h.id} value={h.id}>{h.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div className="form-group">
                  <label className="form-label">Available Days</label>
                  <input type="text" value={availableDays} onChange={(e) => setAvailableDays(e.target.value)} placeholder="Mon, Wed, Fri" className="form-input" />
                </div>

                <div className="form-group">
                  <label className="form-label">Shift Hours</label>
                  <input type="text" value={shiftTiming} onChange={(e) => setShiftTiming(e.target.value)} placeholder="08:00 AM - 04:00 PM" className="form-input" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Consultation Fee ($)</label>
                <input type="number" value={consultationFee} onChange={(e) => setConsultationFee(e.target.value)} className="form-input" />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Save Doctor Roster Record
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Shift Modal */}
      {showEditModal && selectedDoctor && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '480px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Update Shift: {selectedDoctor.name}</h3>
              <button onClick={() => setShowEditModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label className="form-label">Shift Hours</label>
                <input type="text" value={shiftTiming} onChange={(e) => setShiftTiming(e.target.value)} className="form-input" />
              </div>

              <div className="form-group">
                <label className="form-label">Working Days</label>
                <input type="text" value={availableDays} onChange={(e) => setAvailableDays(e.target.value)} className="form-input" />
              </div>

              <div className="form-group">
                <label className="form-label">Consultation Fee ($)</label>
                <input type="number" value={consultationFee} onChange={(e) => setConsultationFee(e.target.value)} className="form-input" />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Update Shift Schedule
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorRosterPage;
