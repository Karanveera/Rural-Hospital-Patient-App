const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { dbGet, dbRun } = require('../database');
const { generateTokens, verifyAccessToken, JWT_REFRESH_SECRET } = require('../middleware/auth');

// Register user
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, role, phone, age, gender, blood_group, license_number, license_photo, vehicle_number, hospital_id } = req.body;

    if (!email || !password || !name || !role) {
      return res.status(400).json({ error: 'Please provide email, password, name, and role.' });
    }

    const validRoles = ['patient', 'staff', 'pharmacy', 'admin', 'ambulance'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role specified.' });
    }

    const existingUser = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists.' });
    }

    // AI License Verification for Ambulance Drivers
    if (role === 'ambulance') {
      if (!license_number || !license_photo || !vehicle_number) {
        return res.status(400).json({ error: 'License number, license photo, and vehicle number are required for ambulance registration.' });
      }

      // Check duplicate license number in driver_licenses
      const existingLicense = await dbGet('SELECT * FROM driver_licenses WHERE license_number = ?', [license_number]);
      if (existingLicense) {
        return res.status(400).json({
          error: `[AI LICENSE INSPECTOR REJECTED]: Driving License #${license_number} is already registered in HealNova. Duplicate license records are prohibited.`
        });
      }

      // Check duplicate vehicle number in ambulances
      const existingVehicle = await dbGet('SELECT * FROM ambulances WHERE vehicle_number = ?', [vehicle_number]);
      if (existingVehicle) {
        return res.status(400).json({
          error: `[AI LICENSE INSPECTOR REJECTED]: Vehicle #${vehicle_number} is already registered under another active unit.`
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=d93838&color=fff`;

    const userResult = await dbRun(
      'INSERT INTO users (email, password, name, role, phone, avatar) VALUES (?, ?, ?, ?, ?, ?)',
      [email, passwordHash, name, role, phone || null, defaultAvatar]
    );

    const userId = userResult.lastID;

    // Populate role-specific records
    if (role === 'patient') {
      await dbRun(
        'INSERT INTO patients (user_id, age, gender, blood_group) VALUES (?, ?, ?, ?)',
        [userId, age ? parseInt(age) : null, gender || null, blood_group || null]
      );
    } else if (role === 'ambulance') {
      // Record approved driver license
      await dbRun(
        'INSERT INTO driver_licenses (user_id, license_number, license_photo, verification_status) VALUES (?, ?, ?, "approved")',
        [userId, license_number, license_photo]
      );

      // Record ambulance vehicle fleet unit
      await dbRun(
        `INSERT INTO ambulances (user_id, hospital_id, vehicle_number, driver_name, driver_phone, current_lat, current_lng, status)
         VALUES (?, ?, ?, ?, ?, 37.7750, -122.4180, 'available')`,
        [userId, parseInt(hospital_id || 1), vehicle_number, name, phone || '+1 555-0911']
      );
    }

    const userObj = { id: userId, email, name, role, avatar: defaultAvatar };
    const { accessToken, refreshToken } = generateTokens(userObj);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: false, // development mode
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(201).json({
      message: 'Registration successful',
      accessToken,
      user: userObj
    });
  } catch (err) {
    console.error('Registration Error:', err);
    return res.status(500).json({ error: 'Internal server error during registration.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, requiredRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Role check if specified
    if (requiredRole && user.role !== requiredRole) {
      return res.status(403).json({ error: `This account is registered as a ${user.role}. Please log in through the ${user.role} portal.` });
    }

    const userObj = { id: user.id, email: user.email, name: user.name, role: user.role, avatar: user.avatar };
    const { accessToken, refreshToken } = generateTokens(userObj);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({
      message: 'Login successful',
      accessToken,
      user: userObj
    });
  } catch (err) {
    console.error('Login Error:', err);
    return res.status(500).json({ error: 'Internal server error during login.' });
  }
});

// Google OAuth Login / Simulation (Patients)
router.post('/google', async (req, res) => {
  try {
    const { googleToken, email, name, avatar } = req.body;

    const userEmail = email || 'google.patient@healnova.com';
    const userName = name || 'Google User';

    let user = await dbGet('SELECT * FROM users WHERE email = ?', [userEmail]);

    if (!user) {
      const passwordHash = await bcrypt.hash('GoogleOAuthSecret123!', 10);
      const userResult = await dbRun(
        'INSERT INTO users (email, password, name, role, avatar, google_id) VALUES (?, ?, ?, ?, ?, ?)',
        [userEmail, passwordHash, userName, 'patient', avatar || null, 'google-oauth-sub-12345']
      );
      const userId = userResult.lastID;
      await dbRun('INSERT INTO patients (user_id) VALUES (?)', [userId]);

      user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
    }

    const userObj = { id: user.id, email: user.email, name: user.name, role: user.role, avatar: user.avatar };
    const { accessToken, refreshToken } = generateTokens(userObj);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({
      message: 'Google login successful',
      accessToken,
      user: userObj
    });
  } catch (err) {
    console.error('Google Auth Error:', err);
    return res.status(500).json({ error: 'Google login failed.' });
  }
});

// Refresh Access Token
router.post('/refresh', async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token cookie missing' });
    }

    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    const user = await dbGet('SELECT * FROM users WHERE id = ?', [decoded.id]);
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists' });
    }

    const userObj = { id: user.id, email: user.email, name: user.name, role: user.role, avatar: user.avatar };
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(userObj);

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({ accessToken, user: userObj });
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
});

// Forgot Password - Generate OTP
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(404).json({ error: 'No account found with this email address.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    await dbRun('UPDATE users SET otp_code = ?, otp_expiry = ? WHERE id = ?', [otp, expiry, user.id]);

    console.log(`[HealNova OTP] Code for ${email}: ${otp}`);

    return res.json({
      message: 'OTP sent to email successfully.',
      simulatedOtp: otp // Returned for rapid local testing
    });
  } catch (err) {
    console.error('Forgot Password Error:', err);
    return res.status(500).json({ error: 'Failed to process forgot password request.' });
  }
});

// Reset Password with OTP
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: 'Email, OTP, and new password are required.' });
    }

    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (!user || user.otp_code !== otp) {
      return res.status(400).json({ error: 'Invalid OTP code.' });
    }

    if (new Date(user.otp_expiry) < new Date()) {
      return res.status(400).json({ error: 'OTP code has expired. Please request a new one.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await dbRun('UPDATE users SET password = ?, otp_code = NULL, otp_expiry = NULL WHERE id = ?', [passwordHash, user.id]);

    return res.json({ message: 'Password reset successfully! You can now log in.' });
  } catch (err) {
    console.error('Reset Password Error:', err);
    return res.status(500).json({ error: 'Failed to reset password.' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('refreshToken');
  return res.json({ message: 'Logged out successfully.' });
});

// Get current user details
router.get('/me', verifyAccessToken, async (req, res) => {
  try {
    const user = await dbGet('SELECT id, email, name, role, phone, avatar, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) return res.status(404).json({ error: 'User not found' });

    let profile = null;
    if (user.role === 'patient') {
      profile = await dbGet('SELECT * FROM patients WHERE user_id = ?', [user.id]);
    }

    return res.json({ user, profile });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch user info.' });
  }
});

module.exports = router;
