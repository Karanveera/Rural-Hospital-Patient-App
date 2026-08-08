const express = require('express');
const router = express.Router();
const { dbGet, dbRun, dbAll } = require('../database');
const { verifyAccessToken, requireRole } = require('../middleware/auth');

// Platform Statistics
router.get('/stats', verifyAccessToken, requireRole('admin'), async (req, res) => {
  try {
    const totalPatients = await dbGet("SELECT COUNT(*) as count FROM users WHERE role = 'patient'");
    const totalDoctors = await dbGet('SELECT COUNT(*) as count FROM doctors');
    const totalHospitals = await dbGet('SELECT COUNT(*) as count FROM hospitals');
    const totalPharmacies = await dbGet("SELECT COUNT(*) as count FROM users WHERE role = 'pharmacy'");
    const totalAppointments = await dbGet('SELECT COUNT(*) as count FROM appointments');
    const totalOrders = await dbGet('SELECT COUNT(*) as count FROM orders');

    const revenueResult = await dbGet("SELECT SUM(total_amount) as sum FROM orders WHERE status != 'cancelled'");
    const totalRevenue = revenueResult?.sum || 0;

    const lowStockCount = await dbGet('SELECT COUNT(*) as count FROM products WHERE stock_quantity <= low_stock_threshold');

    return res.json({
      patients: totalPatients.count,
      doctors: totalDoctors.count,
      hospitals: totalHospitals.count,
      pharmacies: totalPharmacies.count,
      appointments: totalAppointments.count,
      orders: totalOrders.count,
      totalRevenue,
      lowStockAlerts: lowStockCount.count
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch admin stats.' });
  }
});

// Admin Hospitals Data Table & Create
router.get('/hospitals', verifyAccessToken, requireRole('admin'), async (req, res) => {
  try {
    const hospitals = await dbAll('SELECT * FROM hospitals ORDER BY id DESC');
    return res.json(hospitals);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch hospitals.' });
  }
});

router.post('/hospitals', verifyAccessToken, requireRole('admin'), async (req, res) => {
  try {
    const { name, location, phone, emergency_number, total_beds, available_beds } = req.body;
    await dbRun(
      'INSERT INTO hospitals (name, location, phone, emergency_number, total_beds, available_beds) VALUES (?, ?, ?, ?, ?, ?)',
      [name, location, phone, emergency_number, total_beds || 100, available_beds || 30]
    );
    return res.status(201).json({ message: 'Hospital added successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to add hospital.' });
  }
});

// Admin Doctors Data Table
router.get('/doctors', verifyAccessToken, requireRole('admin'), async (req, res) => {
  try {
    const doctors = await dbAll(`
      SELECT d.*, h.name as hospital_name
      FROM doctors d
      LEFT JOIN hospitals h ON d.hospital_id = h.id
      ORDER BY d.id DESC
    `);
    return res.json(doctors);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch doctors table.' });
  }
});

// Admin Patients Data Table
router.get('/patients', verifyAccessToken, requireRole('admin'), async (req, res) => {
  try {
    const patients = await dbAll(`
      SELECT u.id, u.name, u.email, u.phone, u.avatar, u.created_at,
             p.age, p.gender, p.blood_group, p.allergies, p.medical_conditions
      FROM users u
      LEFT JOIN patients p ON u.id = p.user_id
      WHERE u.role = 'patient'
      ORDER BY u.id DESC
    `);
    return res.json(patients);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch patients table.' });
  }
});

// Admin Pharmacies / Shops Data Table
router.get('/shops', verifyAccessToken, requireRole('admin'), async (req, res) => {
  try {
    const shops = await dbAll(`
      SELECT id, email, name, phone, avatar, created_at
      FROM users
      WHERE role = 'pharmacy'
      ORDER BY id DESC
    `);
    return res.json(shops);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch shops table.' });
  }
});

// Delete User / Entity (Admin Control)
router.delete('/users/:id', verifyAccessToken, requireRole('admin'), async (req, res) => {
  try {
    const user = await dbGet('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ error: 'Cannot delete admin account' });

    await dbRun('DELETE FROM users WHERE id = ?', [req.params.id]);
    return res.json({ message: `User ${user.name} removed successfully.` });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete user.' });
  }
});

// Admin Get All SOS Emergency Alerts Log
router.get('/sos-alerts', verifyAccessToken, requireRole('admin'), async (req, res) => {
  try {
    const alerts = await dbAll(`
      SELECT sa.*, u.phone as patient_phone, h.name as accepted_hospital_name, a.vehicle_number as ambulance_vehicle, a.driver_name as ambulance_driver
      FROM sos_alerts sa
      LEFT JOIN users u ON sa.patient_id = u.id
      LEFT JOIN hospitals h ON sa.accepted_by_hospital_id = h.id
      LEFT JOIN ambulances a ON sa.dispatched_ambulance_id = a.id
      ORDER BY sa.created_at DESC
    `);
    return res.json(alerts);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch admin SOS alerts log.' });
  }
});

// Admin Get All Ambulances Fleet Status
router.get('/ambulances', verifyAccessToken, requireRole('admin'), async (req, res) => {
  try {
    const ambulances = await dbAll(`
      SELECT a.*, h.name as hospital_name
      FROM ambulances a
      JOIN hospitals h ON a.hospital_id = h.id
      ORDER BY a.id ASC
    `);
    return res.json(ambulances);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch ambulances fleet.' });
  }
});

module.exports = router;
