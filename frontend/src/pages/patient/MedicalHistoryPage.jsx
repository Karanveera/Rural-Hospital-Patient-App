import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Upload, Plus, Calendar, UserCheck, XCircle, Image as ImageIcon } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const MedicalHistoryPage = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const [title, setTitle] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [prescription, setPrescription] = useState('');
  const [reportUrl, setReportUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('/api/patients/medical-history');
      setRecords(res.data || []);
    } catch (err) {
      console.error('Fetch history error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const formData = new FormData();
    formData.append('title', title);
    formData.append('doctor_name', doctorName);
    formData.append('diagnosis', diagnosis);
    formData.append('prescription', prescription);
    formData.append('report_url', reportUrl);
    if (selectedFile) {
      formData.append('report_image', selectedFile);
    }

    try {
      await axios.post('/api/patients/upload-report', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage('Medical report uploaded successfully!');
      setShowUploadModal(false);
      setTitle('');
      setDiagnosis('');
      setPrescription('');
      setReportUrl('');
      setSelectedFile(null);
      fetchHistory();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload report.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Medical History & Reports</h2>
          <p style={{ color: 'var(--ink-muted)' }}>Secure record timeline and medical document repository</p>
        </div>

        <button onClick={() => setShowUploadModal(true)} className="btn btn-primary">
          <Upload size={18} /> Upload Medical Report
        </button>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      {/* History Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        {records.map(rec => (
          <div key={rec.id} className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: '1.5rem', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                <span className="badge badge-gold">{rec.record_date}</span>
                <h3 style={{ color: 'var(--primary-teal)', fontSize: '1.2rem' }}>{rec.title}</h3>
              </div>

              <div style={{ fontSize: '0.92rem', color: 'var(--ink-muted)', marginBottom: '0.8rem' }}>
                <p style={{ marginBottom: '0.3rem' }}><strong>Attending Doctor:</strong> {rec.doctor_name}</p>
                <p style={{ marginBottom: '0.3rem' }}><strong>Diagnosis:</strong> {rec.diagnosis}</p>
                <p><strong>Prescription:</strong> {rec.prescription || 'N/A'}</p>
              </div>
            </div>

            <div>
              {rec.report_image ? (
                <div style={{ border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', height: '130px' }}>
                  <img
                    src={rec.report_image}
                    alt={rec.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              ) : (
                <div style={{ background: 'var(--paper-bg)', height: '130px', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-subtle)' }}>
                  <ImageIcon size={32} />
                </div>
              )}
            </div>
          </div>
        ))}

        {records.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--ink-muted)' }}>
            <FileText size={48} style={{ color: 'var(--ink-subtle)', marginBottom: '1rem' }} />
            <p>No medical records on file yet.</p>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '520px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Upload Medical Report / Document</h3>
              <button onClick={() => setShowUploadModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit}>
              <div className="form-group">
                <label className="form-label">Document Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Lab Blood Test Results"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Doctor Name</label>
                <input
                  type="text"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="e.g. Dr. Marcus Vance"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Diagnosis / Summary</label>
                <textarea
                  rows="2"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="Clinical findings or lab report summary..."
                  className="form-textarea"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Prescription / Recommendations</label>
                <input
                  type="text"
                  value={prescription}
                  onChange={(e) => setPrescription(e.target.value)}
                  placeholder="Prescribed medications..."
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Image URL OR Select File</label>
                <input
                  type="url"
                  value={reportUrl}
                  onChange={(e) => setReportUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="form-input"
                  style={{ marginBottom: '0.5rem' }}
                />
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="form-input"
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                <Upload size={18} /> Save & Upload Report
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalHistoryPage;
