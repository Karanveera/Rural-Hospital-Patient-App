const express = require('express');
const router = express.Router();
const { dbGet, dbRun, dbAll } = require('../database');
const { verifyAccessToken, requireRole } = require('../middleware/auth');

// Get hospitals
router.get('/hospitals', async (req, res) => {
  try {
    const hospitals = await dbAll('SELECT * FROM hospitals ORDER BY name ASC');
    return res.json(hospitals);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch hospitals.' });
  }
});

// Get doctors
router.get('/doctors', async (req, res) => {
  try {
    const { hospital_id, specialization } = req.query;
    let query = `
      SELECT d.*, h.name as hospital_name, h.location as hospital_location
      FROM doctors d
      JOIN hospitals h ON d.hospital_id = h.id
      WHERE 1=1
    `;
    const params = [];

    if (hospital_id) {
      query += ' AND d.hospital_id = ?';
      params.push(hospital_id);
    }
    if (specialization) {
      query += ' AND d.specialization = ?';
      params.push(specialization);
    }

    query += ' ORDER BY d.name ASC';
    const doctors = await dbAll(query, params);
    return res.json(doctors);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch doctors.' });
  }
});

// Book appointment
router.post('/book', verifyAccessToken, requireRole('patient'), async (req, res) => {
  try {
    const { doctor_id, hospital_id, appointment_date, appointment_time, symptom_notes } = req.body;

    if (!doctor_id || !hospital_id || !appointment_date || !appointment_time) {
      return res.status(400).json({ error: 'Doctor, Hospital, Date, and Time are required.' });
    }

    const qrToken = `HN-APT-${Math.floor(10000 + Math.random() * 90000)}`;

    const result = await dbRun(
      `INSERT INTO appointments (patient_id, doctor_id, hospital_id, appointment_date, appointment_time, status, qr_code_token, symptom_notes)
       VALUES (?, ?, ?, ?, ?, 'scheduled', ?, ?)`,
      [req.user.id, doctor_id, hospital_id, appointment_date, appointment_time, qrToken, symptom_notes || null]
    );

    return res.status(201).json({
      message: 'Appointment booked successfully!',
      appointment_id: result.lastID,
      qr_code_token: qrToken
    });
  } catch (err) {
    console.error('Booking Error:', err);
    return res.status(500).json({ error: 'Failed to book appointment.' });
  }
});

// List appointments for current user or all (staff/admin)
router.get('/list', verifyAccessToken, async (req, res) => {
  try {
    let query = `
      SELECT a.*, 
             u.name as patient_name, u.email as patient_email, u.phone as patient_phone,
             d.name as doctor_name, d.specialization as doctor_specialization, d.consultation_fee,
             h.name as hospital_name, h.location as hospital_location
      FROM appointments a
      JOIN users u ON a.patient_id = u.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN hospitals h ON a.hospital_id = h.id
    `;
    const params = [];

    if (req.user.role === 'patient') {
      query += ' WHERE a.patient_id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY a.appointment_date DESC, a.appointment_time DESC';

    const appointments = await dbAll(query, params);
    return res.json(appointments);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch appointments.' });
  }
});

// Cancel appointment
router.put('/cancel/:id', verifyAccessToken, async (req, res) => {
  try {
    const aptId = req.params.id;
    const appointment = await dbGet('SELECT * FROM appointments WHERE id = ?', [aptId]);

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    if (req.user.role === 'patient' && appointment.patient_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to cancel this appointment.' });
    }

    await dbRun("UPDATE appointments SET status = 'cancelled' WHERE id = ?", [aptId]);
    return res.json({ message: 'Appointment cancelled successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to cancel appointment.' });
  }
});

// Staff Check-In / Verify QR Token
router.post('/verify-qr', verifyAccessToken, requireRole(['staff', 'admin']), async (req, res) => {
  try {
    const { qr_code_token } = req.body;
    if (!qr_code_token) return res.status(400).json({ error: 'QR Code token required.' });

    const appointment = await dbGet(
      `SELECT a.*, u.name as patient_name, d.name as doctor_name, h.name as hospital_name
       FROM appointments a
       JOIN users u ON a.patient_id = u.id
       JOIN doctors d ON a.doctor_id = d.id
       JOIN hospitals h ON a.hospital_id = h.id
       WHERE a.qr_code_token = ?`,
      [qr_code_token]
    );

    if (!appointment) {
      return res.status(404).json({ error: 'Invalid or unrecognized QR token.' });
    }

    await dbRun("UPDATE appointments SET status = 'checked_in' WHERE id = ?", [appointment.id]);
    appointment.status = 'checked_in';

    return res.json({
      success: true,
      message: `Patient ${appointment.patient_name} successfully checked in!`,
      appointment
    });
  } catch (err) {
    return res.status(500).json({ error: 'QR verification failed.' });
  }
});

module.exports = router;
