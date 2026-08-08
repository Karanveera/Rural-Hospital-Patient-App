require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const { initDatabase } = require('./database');

// Import routes
const authRoutes = require('./routes/auth');
const patientRoutes = require('./routes/patients');
const appointmentRoutes = require('./routes/appointments');
const aiConsultationRoutes = require('./routes/aiconsultation');
const pharmacyRoutes = require('./routes/pharmacy');
const staffRoutes = require('./routes/staff');
const adminRoutes = require('./routes/admin');
const ambulanceRoutes = require('./routes/ambulance');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS setup for credentials & cookies
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve static uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    app: 'HealNova Hospital Management Platform API',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/aiconsultation', aiConsultationRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ambulance', ambulanceRoutes);

// Error handler middleware
app.use((err, req, res, next) => {
  console.error('[HealNova Global Error]:', err.stack);
  res.status(500).json({ error: 'An unexpected error occurred on the server.' });
});

// Initialize database then start Express server
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`  HealNova Backend API Server running on port ${PORT}`);
    console.log(`  Health Check: http://localhost:${PORT}/api/health`);
    console.log(`====================================================`);
  });
}).catch(err => {
  console.error('Failed to initialize HealNova database:', err);
});
