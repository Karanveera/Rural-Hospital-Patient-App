import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Stethoscope } from 'lucide-react';

const AdminDoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const res = await axios.get('/api/admin/doctors');
      setDoctors(res.data || []);
    } catch (err) {
      console.error('Fetch doctors error:', err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div>
        <h2>Registered Doctors Overseer</h2>
        <p style={{ color: 'var(--ink-muted)' }}>Complete roster of platform specialist physicians, qualifications, and affiliations</p>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Doctor Name</th>
                <th>Specialization</th>
                <th>Qualification</th>
                <th>Experience</th>
                <th>Hospital Affiliation</th>
                <th>Consultation Fee</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map(d => (
                <tr key={d.id}>
                  <td>#{d.id}</td>
                  <td style={{ fontWeight: 600 }}>{d.name}</td>
                  <td><span className="badge badge-gold">{d.specialization}</span></td>
                  <td>{d.qualification}</td>
                  <td>{d.experience_years} yrs</td>
                  <td>{d.hospital_name}</td>
                  <td style={{ fontWeight: 700 }}>${d.consultation_fee}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDoctorsPage;
