import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, MapPin, Stethoscope, QrCode, XCircle, Plus, Search } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';
import QRModal from '../../components/QRModal';

const AppointmentsPage = () => {
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [myAppointments, setMyAppointments] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [loading, setLoading] = useState(true);

  // Booking Modal Form State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('10:00 AM');
  const [symptomNotes, setSymptomNotes] = useState('');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [qrAppointment, setQrAppointment] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [hospRes, docRes, aptRes] = await Promise.all([
        axios.get('/api/appointments/hospitals'),
        axios.get('/api/appointments/doctors'),
        axios.get('/api/appointments/list')
      ]);
      setHospitals(hospRes.data || []);
      setDoctors(docRes.data || []);
      setMyAppointments(aptRes.data || []);
    } catch (err) {
      console.error('Failed to load appointment data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterDoctors = async () => {
    try {
      const res = await axios.get('/api/appointments/doctors', {
        params: {
          hospital_id: selectedHospital,
          specialization: selectedSpecialization
        }
      });
      setDoctors(res.data || []);
    } catch (err) {
      console.error('Filter Error:', err);
    }
  };

  const handleOpenBooking = (doc) => {
    setSelectedDoctorForBooking(doc);
    // Set tomorrow date default
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setBookingDate(tomorrow.toISOString().split('T')[0]);
    setShowBookingModal(true);
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const res = await axios.post('/api/appointments/book', {
        doctor_id: selectedDoctorForBooking.id,
        hospital_id: selectedDoctorForBooking.hospital_id,
        appointment_date: bookingDate,
        appointment_time: bookingTime,
        symptom_notes: symptomNotes
      });

      setMessage(res.data.message);
      setShowBookingModal(false);
      setSymptomNotes('');
      fetchInitialData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to book appointment.');
    }
  };

  const handleCancelAppointment = async (aptId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await axios.put(`/api/appointments/cancel/${aptId}`);
      setMessage('Appointment cancelled successfully.');
      fetchInitialData();
    } catch (err) {
      setError('Failed to cancel appointment.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Book & Manage Appointments</h2>
          <p style={{ color: 'var(--ink-muted)' }}>Find specialist doctors and generate instant check-in QR codes</p>
        </div>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      {/* Filter Toolbar */}
      <div className="card" style={{ padding: '1.2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1rem', alignItems: 'flex-end' }}>
          <div>
            <label className="form-label">Select Hospital / Clinic</label>
            <select
              value={selectedHospital}
              onChange={(e) => setSelectedHospital(e.target.value)}
              className="form-select"
            >
              <option value="">All Hospitals</option>
              {hospitals.map(h => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Specialization</label>
            <select
              value={selectedSpecialization}
              onChange={(e) => setSelectedSpecialization(e.target.value)}
              className="form-select"
            >
              <option value="">All Specializations</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Dermatology">Dermatology</option>
              <option value="General Physician">General Physician</option>
              <option value="Neurology">Neurology</option>
              <option value="Pediatrics">Pediatrics</option>
            </select>
          </div>

          <button onClick={handleFilterDoctors} className="btn btn-primary" style={{ padding: '0.75rem 1.4rem' }}>
            <Search size={18} /> Search Doctors
          </button>
        </div>
      </div>

      {/* Doctor Roster Directory Grid */}
      <div>
        <h3 style={{ marginBottom: '1rem' }}>Available Specialist Doctors</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.2rem' }}>
          {doctors.map(doc => (
            <div key={doc.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.8rem' }}>
                  <div>
                    <h4 style={{ color: 'var(--primary-teal)', fontSize: '1.1rem' }}>{doc.name}</h4>
                    <span className="badge badge-gold">{doc.specialization}</span>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--ink-main)', fontSize: '1.05rem' }}>
                    ${doc.consultation_fee}
                  </span>
                </div>

                <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', display: 'flex', flexDirection: 'column', gap: '0.3rem', marginBottom: '1rem' }}>
                  <p><strong>Qualification:</strong> {doc.qualification} ({doc.experience_years} yrs exp)</p>
                  <p><strong>Hospital:</strong> {doc.hospital_name}</p>
                  <p><strong>Available:</strong> {doc.available_days} ({doc.shift_timing})</p>
                </div>
              </div>

              <button onClick={() => handleOpenBooking(doc)} className="btn btn-primary" style={{ width: '100%' }}>
                <Calendar size={16} /> Book Appointment
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* My Booked Appointments Table */}
      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>My Scheduled Appointments</h3>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Doctor</th>
                <th>Hospital</th>
                <th>Status</th>
                <th>Check-In QR</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {myAppointments.map(apt => (
                <tr key={apt.id}>
                  <td style={{ fontWeight: 600 }}>{apt.appointment_date} at {apt.appointment_time}</td>
                  <td>{apt.doctor_name} ({apt.doctor_specialization})</td>
                  <td>{apt.hospital_name}</td>
                  <td>
                    <span className={`badge ${apt.status === 'scheduled' ? 'badge-warning' : apt.status === 'checked_in' ? 'badge-success' : 'badge-danger'}`}>
                      {apt.status}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => setQrAppointment(apt)} className="btn btn-secondary" style={{ padding: '0.3rem 0.7rem', fontSize: '0.82rem' }}>
                      <QrCode size={16} /> QR Pass
                    </button>
                  </td>
                  <td>
                    {apt.status === 'scheduled' && (
                      <button onClick={() => handleCancelAppointment(apt.id)} className="btn btn-danger" style={{ padding: '0.3rem 0.7rem', fontSize: '0.82rem' }}>
                        <XCircle size={16} /> Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {myAppointments.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--ink-muted)' }}>
                    No appointments booked yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedDoctorForBooking && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Book Appointment with {selectedDoctorForBooking.name}</h3>
              <button onClick={() => setShowBookingModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleBookSubmit}>
              <div className="form-group">
                <label className="form-label">Doctor & Specialty</label>
                <input
                  type="text"
                  disabled
                  value={`${selectedDoctorForBooking.name} (${selectedDoctorForBooking.specialization})`}
                  className="form-input"
                  style={{ background: 'var(--paper-bg)' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div className="form-group">
                  <label className="form-label">Appointment Date</label>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Time Slot</label>
                  <select value={bookingTime} onChange={(e) => setBookingTime(e.target.value)} className="form-select">
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:15 PM">02:15 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Symptom Notes (Optional)</label>
                <textarea
                  rows="3"
                  value={symptomNotes}
                  onChange={(e) => setSymptomNotes(e.target.value)}
                  placeholder="Describe your current symptoms or reason for visit..."
                  className="form-textarea"
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Confirm Booking & Generate QR Pass
              </button>
            </form>
          </div>
        </div>
      )}

      <QRModal isOpen={!!qrAppointment} onClose={() => setQrAppointment(null)} appointment={qrAppointment} />
    </div>
  );
};

export default AppointmentsPage;
