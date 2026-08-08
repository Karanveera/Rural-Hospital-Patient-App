import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Building2, Plus, FileText, Printer, CheckCircle, XCircle } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const AdmissionsPage = () => {
  const [admissions, setAdmissions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [selectedAdmission, setSelectedAdmission] = useState(null);

  // Form State
  const [patientId, setPatientId] = useState('');
  const [hospitalId, setHospitalId] = useState(1);
  const [admissionDate, setAdmissionDate] = useState(new Date().toISOString().split('T')[0]);
  const [primaryDiagnosis, setPrimaryDiagnosis] = useState('');
  const [attendingDoctor, setAttendingDoctor] = useState('Dr. Marcus Vance');

  // Discharge Form State
  const [dischargeDate, setDischargeDate] = useState(new Date().toISOString().split('T')[0]);
  const [treatmentSummary, setTreatmentSummary] = useState('');
  const [followUpInstructions, setFollowUpInstructions] = useState('');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [admRes, patRes, hospRes] = await Promise.all([
        axios.get('/api/staff/admissions'),
        axios.get('/api/staff/patients-lookup'),
        axios.get('/api/appointments/hospitals')
      ]);
      setAdmissions(admRes.data || []);
      setPatients(patRes.data || []);
      setHospitals(hospRes.data || []);
      if (patRes.data && patRes.data.length > 0) {
        setPatientId(patRes.data[0].id);
      }
    } catch (err) {
      console.error('Fetch admissions error:', err);
    }
  };

  const handleAdmitSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await axios.post('/api/staff/admissions', {
        patient_id: patientId,
        hospital_id: hospitalId,
        admission_date: admissionDate,
        primary_diagnosis: primaryDiagnosis,
        attending_doctor: attendingDoctor
      });

      setMessage('Patient admitted successfully!');
      setShowAdmitModal(false);
      setPrimaryDiagnosis('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to admit patient.');
    }
  };

  const handleOpenDischarge = (adm) => {
    setSelectedAdmission(adm);
    setTreatmentSummary(adm.treatment_summary || 'Patient received course of IV antibiotics and respiratory monitoring.');
    setFollowUpInstructions(adm.follow_up_instructions || 'Rest for 7 days. Take oral medications as directed.');
    setShowDischargeModal(true);
  };

  const handleDischargeSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await axios.put(`/api/staff/admissions/${selectedAdmission.id}/discharge`, {
        discharge_date: dischargeDate,
        treatment_summary: treatmentSummary,
        follow_up_instructions: followUpInstructions
      });

      setMessage('Discharge summary generated and patient discharged!');
      setShowDischargeModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to discharge patient.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Patient Admissions & Discharge Summaries</h2>
          <p style={{ color: 'var(--ink-muted)' }}>Manage ward admissions, bed tracking, and formal medical discharge reports</p>
        </div>

        <button onClick={() => setShowAdmitModal(true)} className="btn btn-primary">
          <Plus size={18} /> Admit Inpatient
        </button>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Hospital</th>
                <th>Admission Date</th>
                <th>Discharge Date</th>
                <th>Primary Diagnosis</th>
                <th>Attending Doctor</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admissions.map(adm => (
                <tr key={adm.id}>
                  <td style={{ fontWeight: 600 }}>{adm.patient_name}</td>
                  <td>{adm.hospital_name}</td>
                  <td>{adm.admission_date}</td>
                  <td>{adm.discharge_date}</td>
                  <td>{adm.primary_diagnosis}</td>
                  <td>{adm.attending_doctor}</td>
                  <td>
                    <span className={`badge ${adm.status === 'admitted' ? 'badge-warning' : 'badge-success'}`}>
                      {adm.status}
                    </span>
                  </td>
                  <td>
                    {adm.status === 'admitted' ? (
                      <button onClick={() => handleOpenDischarge(adm)} className="btn btn-gold" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
                        <FileText size={16} /> Discharge Summary
                      </button>
                    ) : (
                      <button onClick={() => window.print()} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
                        <Printer size={16} /> Print Report
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admit Patient Modal */}
      {showAdmitModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '520px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Admit Patient to Hospital Ward</h3>
              <button onClick={() => setShowAdmitModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleAdmitSubmit}>
              <div className="form-group">
                <label className="form-label">Select Patient</label>
                <select value={patientId} onChange={(e) => setPatientId(e.target.value)} className="form-select">
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.email})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div className="form-group">
                  <label className="form-label">Hospital</label>
                  <select value={hospitalId} onChange={(e) => setHospitalId(e.target.value)} className="form-select">
                    {hospitals.map(h => (
                      <option key={h.id} value={h.id}>{h.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Admission Date</label>
                  <input type="date" required value={admissionDate} onChange={(e) => setAdmissionDate(e.target.value)} className="form-input" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Attending Doctor</label>
                <input type="text" required value={attendingDoctor} onChange={(e) => setAttendingDoctor(e.target.value)} className="form-input" />
              </div>

              <div className="form-group">
                <label className="form-label">Primary Diagnosis</label>
                <textarea rows="3" required value={primaryDiagnosis} onChange={(e) => setPrimaryDiagnosis(e.target.value)} placeholder="Condition requiring inpatient monitoring..." className="form-textarea" />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Admit Patient & Assign Bed
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Discharge Summary Modal */}
      {showDischargeModal && selectedAdmission && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '580px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Generate Discharge Summary: {selectedAdmission.patient_name}</h3>
              <button onClick={() => setShowDischargeModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleDischargeSubmit}>
              <div style={{ background: 'var(--paper-bg)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                <p><strong>Primary Diagnosis:</strong> {selectedAdmission.primary_diagnosis}</p>
                <p><strong>Admission Date:</strong> {selectedAdmission.admission_date}</p>
              </div>

              <div className="form-group">
                <label className="form-label">Discharge Date</label>
                <input type="date" required value={dischargeDate} onChange={(e) => setDischargeDate(e.target.value)} className="form-input" />
              </div>

              <div className="form-group">
                <label className="form-label">Clinical Treatment Summary</label>
                <textarea rows="3" required value={treatmentSummary} onChange={(e) => setTreatmentSummary(e.target.value)} className="form-textarea" />
              </div>

              <div className="form-group">
                <label className="form-label">Follow-Up Instructions & Medication</label>
                <textarea rows="3" required value={followUpInstructions} onChange={(e) => setFollowUpInstructions(e.target.value)} className="form-textarea" />
              </div>

              <button type="submit" className="btn btn-gold" style={{ width: '100%' }}>
                Finalize & Discharge Patient
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdmissionsPage;
