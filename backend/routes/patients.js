const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { dbGet, dbRun, dbAll } = require('../database');
const { verifyAccessToken, requireRole } = require('../middleware/auth');

// Multer storage for uploaded medical reports
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'report-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Get patient profile
router.get('/profile', verifyAccessToken, requireRole(['patient', 'staff', 'admin']), async (req, res) => {
  try {
    const targetUserId = req.query.patient_user_id || req.user.id;
    const user = await dbGet('SELECT id, email, name, role, phone, avatar FROM users WHERE id = ?', [targetUserId]);
    const patientData = await dbGet('SELECT * FROM patients WHERE user_id = ?', [targetUserId]);

    return res.json({ user, patient: patientData || {} });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch patient profile.' });
  }
});

// Update patient profile
router.put('/profile', verifyAccessToken, requireRole('patient'), async (req, res) => {
  try {
    const { name, phone, age, gender, blood_group, emergency_contact_name, emergency_contact_phone, address, allergies, medical_conditions } = req.body;

    await dbRun('UPDATE users SET name = ?, phone = ? WHERE id = ?', [name, phone, req.user.id]);

    const existingPatient = await dbGet('SELECT * FROM patients WHERE user_id = ?', [req.user.id]);
    if (existingPatient) {
      await dbRun(
        `UPDATE patients SET age = ?, gender = ?, blood_group = ?, emergency_contact_name = ?, emergency_contact_phone = ?, address = ?, allergies = ?, medical_conditions = ? WHERE user_id = ?`,
        [age, gender, blood_group, emergency_contact_name, emergency_contact_phone, address, allergies, medical_conditions, req.user.id]
      );
    } else {
      await dbRun(
        `INSERT INTO patients (user_id, age, gender, blood_group, emergency_contact_name, emergency_contact_phone, address, allergies, medical_conditions)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, age, gender, blood_group, emergency_contact_name, emergency_contact_phone, address, allergies, medical_conditions]
      );
    }

    return res.json({ message: 'Profile updated successfully.' });
  } catch (err) {
    console.error('Update Profile Error:', err);
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// Haversine formula distance calculation in KM
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of Earth in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in KM
}

// SOS Emergency Trigger Endpoint
router.post('/sos', verifyAccessToken, requireRole('patient'), async (req, res) => {
  try {
    const { latitude, longitude, address } = req.body;
    const patLat = parseFloat(latitude) || 37.7749;
    const patLng = parseFloat(longitude) || -122.4194;

    const patientUser = await dbGet('SELECT * FROM users WHERE id = ?', [req.user.id]);
    const patientDetails = await dbGet('SELECT * FROM patients WHERE user_id = ?', [req.user.id]);

    // 1. Create SOS Alert Record in Database (broadcasted status)
    const alertResult = await dbRun(
      `INSERT INTO sos_alerts (patient_id, patient_name, patient_phone, latitude, longitude, address, status)
       VALUES (?, ?, ?, ?, ?, ?, 'broadcasted')`,
      [req.user.id, patientUser.name, patientUser.phone || '+1 555-0192', patLat, patLng, address || 'Geo-Location Dispatch']
    );
    const alertId = alertResult.lastID;

    // 2. Fetch available ambulances & calculate distance
    const availableAmbulances = await dbAll(`
      SELECT a.*, h.name as hospital_name
      FROM ambulances a
      JOIN hospitals h ON a.hospital_id = h.id
      WHERE a.status = 'available'
    `);

    const ambulancesWithDistance = availableAmbulances.map(amb => {
      const distance = calculateDistance(patLat, patLng, amb.current_lat, amb.current_lng);
      const etaMins = Math.max(3, Math.round(distance * 3)); // Approx 3 mins per km
      return {
        ...amb,
        distance_km: parseFloat(distance.toFixed(2)),
        eta_minutes: etaMins
      };
    }).sort((a, b) => a.distance_km - b.distance_km);

    const timestamp = new Date().toLocaleString();
    console.log(`[EMERGENCY SOS ALERT #${alertId} BROADCASTED]`);
    console.log(`Patient: ${patientUser.name} (${patientUser.phone}) | Location: Lat ${patLat}, Lng ${patLng}`);

    return res.json({
      success: true,
      alert_id: alertId,
      message: 'EMERGENCY SOS BROADCASTED! Hospitals and emergency services notified. Nearby ambulances located.',
      timestamp,
      location: { latitude: patLat, longitude: patLng, address },
      nearest_ambulances: ambulancesWithDistance.slice(0, 3)
    });
  } catch (err) {
    console.error('SOS Error:', err);
    return res.status(500).json({ error: 'Failed to trigger SOS emergency alert.' });
  }
});

// Patient Check Real-time SOS Alert Status
router.get('/sos/status/:id', verifyAccessToken, requireRole('patient'), async (req, res) => {
  try {
    const alert = await dbGet('SELECT * FROM sos_alerts WHERE id = ? AND patient_id = ?', [req.params.id, req.user.id]);
    if (!alert) return res.status(404).json({ error: 'SOS Alert not found' });

    let ambulanceDetails = null;
    if (alert.dispatched_ambulance_id) {
      ambulanceDetails = await dbGet(`
        SELECT a.*, h.name as hospital_name
        FROM ambulances a
        JOIN hospitals h ON a.hospital_id = h.id
        WHERE a.id = ?
      `, [alert.dispatched_ambulance_id]);
    }

    return res.json({ alert, ambulance: ambulanceDetails });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch SOS alert status.' });
  }
});

// Get patient medical history & reports
router.get('/medical-history', verifyAccessToken, async (req, res) => {
  try {
    const patientId = req.query.patient_id || req.user.id;
    const records = await dbAll('SELECT * FROM medical_records WHERE patient_id = ? ORDER BY record_date DESC', [patientId]);
    return res.json(records);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch medical history.' });
  }
});

// Upload medical report
router.post('/upload-report', verifyAccessToken, upload.single('report_image'), async (req, res) => {
  try {
    const { doctor_name, title, diagnosis, prescription, record_date } = req.body;
    let report_image = '';

    if (req.file) {
      report_image = `/uploads/${req.file.filename}`;
    } else if (req.body.report_url) {
      report_image = req.body.report_url;
    } else {
      report_image = 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600';
    }

    await dbRun(
      `INSERT INTO medical_records (patient_id, doctor_name, title, diagnosis, prescription, report_image, record_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, doctor_name || 'Dr. Self Upload', title || 'Patient Uploaded Document', diagnosis || 'General Medical Report', prescription || 'N/A', report_image, record_date || new Date().toISOString().split('T')[0]]
    );

    return res.status(201).json({ message: 'Medical report uploaded successfully.' });
  } catch (err) {
    console.error('Upload Error:', err);
    return res.status(500).json({ error: 'Failed to upload report.' });
  }
});

module.exports = router;
