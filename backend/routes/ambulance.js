const express = require('express');
const router = express.Router();
const { dbGet, dbRun, dbAll } = require('../database');
const { verifyAccessToken, requireRole } = require('../middleware/auth');

// Get Driver Ambulance Profile & Vehicle Unit
router.get('/profile', verifyAccessToken, requireRole(['ambulance', 'admin']), async (req, res) => {
  try {
    const ambulance = await dbGet(`
      SELECT a.*, h.name as hospital_name, dl.license_number, dl.license_photo, dl.verification_status
      FROM ambulances a
      JOIN hospitals h ON a.hospital_id = h.id
      LEFT JOIN driver_licenses dl ON a.user_id = dl.user_id
      WHERE a.user_id = ? OR a.id = 1
    `, [req.user.id]);

    return res.json(ambulance || {});
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch ambulance driver profile.' });
  }
});

// Get Dispatches assigned to this Ambulance Driver
router.get('/my-dispatches', verifyAccessToken, requireRole(['ambulance', 'admin']), async (req, res) => {
  try {
    const amb = await dbGet('SELECT id FROM ambulances WHERE user_id = ? OR id = 1', [req.user.id]);
    const ambId = amb ? amb.id : 1;

    const dispatches = await dbAll(`
      SELECT sa.*, p.age, p.gender, p.blood_group, p.allergies, p.medical_conditions, p.emergency_contact_name, p.emergency_contact_phone
      FROM sos_alerts sa
      LEFT JOIN patients p ON sa.patient_id = p.user_id
      WHERE sa.dispatched_ambulance_id = ? OR sa.status = 'accepted'
      ORDER BY sa.created_at DESC
    `, [ambId]);

    return res.json(dispatches);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch driver dispatches.' });
  }
});

// Update Duty Status & Live Location
router.put('/duty-status', verifyAccessToken, requireRole(['ambulance', 'admin']), async (req, res) => {
  try {
    const { status, latitude, longitude } = req.body;
    const amb = await dbGet('SELECT id FROM ambulances WHERE user_id = ? OR id = 1', [req.user.id]);
    const ambId = amb ? amb.id : 1;

    const lat = latitude ? parseFloat(latitude) : 37.7750;
    const lng = longitude ? parseFloat(longitude) : -122.4180;

    await dbRun(
      'UPDATE ambulances SET status = ?, current_lat = ?, current_lng = ? WHERE id = ?',
      [status || 'available', lat, lng, ambId]
    );

    return res.json({ message: `Duty status updated to ${status}. Live location refreshed.` });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update duty status.' });
  }
});

module.exports = router;
