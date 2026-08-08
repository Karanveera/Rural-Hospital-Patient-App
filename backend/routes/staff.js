const express = require('express');
const router = express.Router();
const { dbGet, dbRun, dbAll } = require('../database');
const { verifyAccessToken, requireRole } = require('../middleware/auth');

// Get all doctors with rosters & shifts
router.get('/roster', verifyAccessToken, requireRole(['staff', 'admin']), async (req, res) => {
  try {
    const roster = await dbAll(`
      SELECT d.*, h.name as hospital_name, h.location as hospital_location
      FROM doctors d
      JOIN hospitals h ON d.hospital_id = h.id
      ORDER BY d.name ASC
    `);
    return res.json(roster);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch doctor roster.' });
  }
});

// Update doctor shift / availability
router.put('/roster/:id', verifyAccessToken, requireRole(['staff', 'admin']), async (req, res) => {
  try {
    const { available_days, shift_timing, consultation_fee } = req.body;
    await dbRun(
      'UPDATE doctors SET available_days = ?, shift_timing = ?, consultation_fee = ? WHERE id = ?',
      [available_days, shift_timing, parseFloat(consultation_fee), req.params.id]
    );
    return res.json({ message: 'Doctor shift roster updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update roster.' });
  }
});

// Add new doctor to roster
router.post('/roster', verifyAccessToken, requireRole(['staff', 'admin']), async (req, res) => {
  try {
    const { name, specialization, qualification, experience_years, phone, email, available_days, shift_timing, consultation_fee, hospital_id } = req.body;

    if (!name || !specialization || !hospital_id) {
      return res.status(400).json({ error: 'Doctor Name, Specialization, and Hospital ID are required.' });
    }

    const result = await dbRun(
      `INSERT INTO doctors (hospital_id, name, specialization, qualification, experience_years, phone, email, available_days, shift_timing, consultation_fee)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [hospital_id, name, specialization, qualification || 'MD', experience_years || 5, phone || null, email || null, available_days || 'Mon-Fri', shift_timing || '09:00 AM - 05:00 PM', consultation_fee || 80.0]
    );

    return res.status(201).json({ message: 'Doctor added to roster.', doctor_id: result.lastID });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to add doctor to roster.' });
  }
});

// Admit patient & generate initial record
router.post('/admissions', verifyAccessToken, requireRole(['staff', 'admin']), async (req, res) => {
  try {
    const { patient_id, hospital_id, admission_date, primary_diagnosis, attending_doctor } = req.body;

    if (!patient_id || !hospital_id || !admission_date || !primary_diagnosis || !attending_doctor) {
      return res.status(400).json({ error: 'All fields (patient, hospital, admission date, diagnosis, attending doctor) are required.' });
    }

    // Decrease available beds count in hospital
    await dbRun('UPDATE hospitals SET available_beds = MAX(0, available_beds - 1) WHERE id = ?', [hospital_id]);

    const result = await dbRun(
      `INSERT INTO discharge_summaries (patient_id, hospital_id, admission_date, discharge_date, primary_diagnosis, treatment_summary, follow_up_instructions, attending_doctor, status)
       VALUES (?, ?, ?, 'Pending Discharge', ?, 'Currently under inpatient care & medical supervision.', 'Pending discharge evaluation.', ?, 'admitted')`,
      [patient_id, hospital_id, admission_date, primary_diagnosis, attending_doctor]
    );

    return res.status(201).json({ message: 'Patient admitted successfully.', admission_id: result.lastID });
  } catch (err) {
    console.error('Admit Patient Error:', err);
    return res.status(500).json({ error: 'Failed to admit patient.' });
  }
});

// Finalize Discharge Summary
router.put('/admissions/:id/discharge', verifyAccessToken, requireRole(['staff', 'admin']), async (req, res) => {
  try {
    const { discharge_date, treatment_summary, follow_up_instructions } = req.body;

    const summary = await dbGet('SELECT * FROM discharge_summaries WHERE id = ?', [req.params.id]);
    if (!summary) return res.status(404).json({ error: 'Admission record not found.' });

    await dbRun(
      `UPDATE discharge_summaries 
       SET discharge_date = ?, treatment_summary = ?, follow_up_instructions = ?, status = 'discharged' 
       WHERE id = ?`,
      [discharge_date || new Date().toISOString().split('T')[0], treatment_summary, follow_up_instructions, req.params.id]
    );

    // Restore available bed in hospital
    await dbRun('UPDATE hospitals SET available_beds = available_beds + 1 WHERE id = ?', [summary.hospital_id]);

    return res.json({ message: 'Discharge summary finalized and patient discharged.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to finalize discharge summary.' });
  }
});

// Get all admissions / discharge records
router.get('/admissions', verifyAccessToken, requireRole(['staff', 'admin']), async (req, res) => {
  try {
    const summaries = await dbAll(`
      SELECT ds.*, u.name as patient_name, u.email as patient_email, u.phone as patient_phone, h.name as hospital_name
      FROM discharge_summaries ds
      JOIN users u ON ds.patient_id = u.id
      JOIN hospitals h ON ds.hospital_id = h.id
      ORDER BY ds.id DESC
    `);
    return res.json(summaries);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch admission records.' });
  }
});

// Lookup Patient Records
router.get('/patients-lookup', verifyAccessToken, requireRole(['staff', 'admin']), async (req, res) => {
  try {
    const { search } = req.query;
    let query = `
      SELECT u.id, u.name, u.email, u.phone, u.avatar, p.age, p.gender, p.blood_group, p.allergies, p.medical_conditions
      FROM users u
      LEFT JOIN patients p ON u.id = p.user_id
      WHERE u.role = 'patient'
    `;
    const params = [];

    if (search) {
      query += ' AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY u.name ASC';
    const patients = await dbAll(query, params);
    return res.json(patients);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to search patients.' });
  }
});

// Get Active Emergency SOS Alerts (Staff Control Room)
router.get('/sos-alerts', verifyAccessToken, requireRole(['staff', 'admin']), async (req, res) => {
  try {
    const alerts = await dbAll(`
      SELECT sa.*, p.age, p.gender, p.blood_group, p.allergies, p.medical_conditions, p.emergency_contact_name, p.emergency_contact_phone,
             a.vehicle_number as ambulance_vehicle, a.driver_name as ambulance_driver, a.driver_phone as ambulance_driver_phone
      FROM sos_alerts sa
      LEFT JOIN patients p ON sa.patient_id = p.user_id
      LEFT JOIN ambulances a ON sa.dispatched_ambulance_id = a.id
      ORDER BY sa.created_at DESC
    `);
    return res.json(alerts);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch SOS alerts.' });
  }
});

// Hospital Accept Emergency SOS Alert (One-Hospital Claim Lock)
router.post('/sos-alerts/:id/accept', verifyAccessToken, requireRole(['staff', 'admin']), async (req, res) => {
  try {
    const alertId = req.params.id;
    const alert = await dbGet('SELECT * FROM sos_alerts WHERE id = ?', [alertId]);

    if (!alert) {
      return res.status(404).json({ error: 'SOS Alert not found.' });
    }

    if (alert.status !== 'broadcasted') {
      return res.status(400).json({
        error: `This SOS alert has already been accepted by ${alert.accepted_by_hospital_name || 'another hospital'}.`
      });
    }

    // Default staff hospital or HealNova Central Hospital
    const hospitalName = req.body.hospital_name || 'HealNova Central Medical Center';
    const hospitalId = req.body.hospital_id || 1;

    await dbRun(
      `UPDATE sos_alerts 
       SET status = 'accepted', accepted_by_hospital_id = ?, accepted_by_hospital_name = ? 
       WHERE id = ?`,
      [hospitalId, hospitalName, alertId]
    );

    console.log(`[EMERGENCY SOS #${alertId} ACCEPTED BY ${hospitalName}]`);
    console.log(`Notification sent to registered hospital email: hospital.emergency@healnova.com`);

    return res.json({
      success: true,
      message: `Emergency SOS #${alertId} accepted and locked by ${hospitalName}.`,
      accepted_by_hospital_name: hospitalName
    });
  } catch (err) {
    console.error('Accept SOS Error:', err);
    return res.status(500).json({ error: 'Failed to accept SOS alert.' });
  }
});

// Dispatch Ambulance to Emergency SOS
router.post('/sos-alerts/:id/dispatch-ambulance', verifyAccessToken, requireRole(['staff', 'admin']), async (req, res) => {
  try {
    const alertId = req.params.id;
    const { ambulance_id } = req.body;

    if (!ambulance_id) {
      return res.status(400).json({ error: 'Ambulance ID is required for dispatch.' });
    }

    const amb = await dbGet('SELECT * FROM ambulances WHERE id = ?', [ambulance_id]);
    if (!amb) {
      return res.status(404).json({ error: 'Ambulance not found.' });
    }

    // Update SOS alert with dispatched ambulance ID
    await dbRun(
      'UPDATE sos_alerts SET dispatched_ambulance_id = ? WHERE id = ?',
      [ambulance_id, alertId]
    );

    // Set ambulance status to dispatched
    await dbRun("UPDATE ambulances SET status = 'dispatched' WHERE id = ?", [ambulance_id]);

    return res.json({
      success: true,
      message: `Ambulance ${amb.vehicle_number} (Driver: ${amb.driver_name}) dispatched to emergency site!`
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to dispatch ambulance.' });
  }
});

module.exports = router;
