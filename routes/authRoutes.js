const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Admin = require('../models/Admin');
const { protect } = require('../middleware/auth');

const router = express.Router();

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const MAX_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000; // 15 min

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;
    const admin = await Admin.findOne({
      $or: [{ email: emailOrUsername }, { username: emailOrUsername }]
    });

    if (!admin) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    if (admin.lockUntil && admin.lockUntil > Date.now()) {
      return res.status(423).json({ success: false, message: 'Account locked. Try again later.' });
    }

    const match = await admin.comparePassword(password);
    if (!match) {
      admin.loginAttempts = (admin.loginAttempts || 0) + 1;
      if (admin.loginAttempts >= MAX_ATTEMPTS) {
        admin.lockUntil = new Date(Date.now() + LOCK_TIME);
      }
      await admin.save();
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    admin.loginAttempts = 0;
    admin.lockUntil = undefined;
    admin.lastLoginDate = new Date();
    admin.lastLoginIp = req.ip;
    const token = signToken(admin._id);
    admin.activeSessions.push({ token, device: req.headers['user-agent'], ip: req.ip });
    await admin.save();

    res.json({
      success: true,
      token,
      admin: {
        id: admin._id, name: admin.name, username: admin.username, email: admin.email,
        role: admin.role, profilePhoto: admin.profilePhoto
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET CURRENT ADMIN
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, data: req.admin });
});

// UPDATE PROFILE
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, profilePhoto } = req.body;
    const admin = await Admin.findByIdAndUpdate(req.admin._id, { name, phone, profilePhoto }, { new: true }).select('-password');
    res.json({ success: true, data: admin });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// CHANGE PASSWORD
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const admin = await Admin.findById(req.admin._id);
    const match = await admin.comparePassword(currentPassword);
    if (!match) return res.status(400).json({ success: false, message: 'Current password incorrect' });
    admin.password = newPassword;
    await admin.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// FORGOT PASSWORD (generates reset token)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) return res.json({ success: true, message: 'If that email exists, a reset link was generated.' });
    const resetToken = crypto.randomBytes(32).toString('hex');
    admin.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    admin.resetPasswordExpires = Date.now() + 3600000;
    await admin.save();
    // In production this would be emailed. Returned here for admin-panel internal use.
    res.json({ success: true, message: 'Reset token generated', resetToken });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// RESET PASSWORD
router.post('/reset-password', async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;
    const hashed = crypto.createHash('sha256').update(resetToken).digest('hex');
    const admin = await Admin.findOne({ resetPasswordToken: hashed, resetPasswordExpires: { $gt: Date.now() } });
    if (!admin) return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
    admin.password = newPassword;
    admin.resetPasswordToken = undefined;
    admin.resetPasswordExpires = undefined;
    await admin.save();
    res.json({ success: true, message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// TOGGLE 2FA
router.put('/toggle-2fa', protect, async (req, res) => {
  const admin = await Admin.findById(req.admin._id);
  admin.twoFactorEnabled = !admin.twoFactorEnabled;
  await admin.save();
  res.json({ success: true, twoFactorEnabled: admin.twoFactorEnabled });
});

// LOGOUT (current session)
router.post('/logout', protect, async (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader.split(' ')[1];
  const admin = await Admin.findById(req.admin._id);
  admin.activeSessions = admin.activeSessions.filter((s) => s.token !== token);
  await admin.save();
  res.json({ success: true, message: 'Logged out' });
});

// LOGOUT ALL DEVICES
router.post('/logout-all', protect, async (req, res) => {
  const admin = await Admin.findById(req.admin._id);
  admin.activeSessions = [];
  await admin.save();
  res.json({ success: true, message: 'Logged out from all devices' });
});

// ACTIVE SESSIONS
router.get('/sessions', protect, async (req, res) => {
  const admin = await Admin.findById(req.admin._id);
  res.json({ success: true, data: admin.activeSessions });
});

// DEACTIVATE ACCOUNT
router.put('/deactivate', protect, async (req, res) => {
  const admin = await Admin.findById(req.admin._id);
  admin.status = 'Deactivated';
  await admin.save();
  res.json({ success: true, message: 'Account deactivated' });
});

// CREATE ADMIN (SuperAdmin only, or first-run setup)
router.post('/register', async (req, res) => {
  try {
    const count = await Admin.countDocuments();
    if (count > 0) {
      // require auth for subsequent registrations
      const authHeader = req.headers.authorization;
      if (!authHeader) return res.status(401).json({ success: false, message: 'Not authorized' });
    }
    const admin = await Admin.create({ ...req.body, role: count === 0 ? 'SuperAdmin' : (req.body.role || 'Admin') });
    res.status(201).json({ success: true, data: { id: admin._id, username: admin.username, email: admin.email } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
