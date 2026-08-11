const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const sessionSchema = new mongoose.Schema({
  token: String,
  device: String,
  ip: String,
  loginAt: { type: Date, default: Date.now }
}, { _id: false });

const adminSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  phone: String,
  profilePhoto: String,
  role: { type: String, enum: ['SuperAdmin', 'Admin', 'Staff'], default: 'Admin' },
  status: { type: String, enum: ['Active', 'Inactive', 'Deactivated'], default: 'Active' },
  password: { type: String, required: true },
  twoFactorEnabled: { type: Boolean, default: false },
  loginNotifications: { type: Boolean, default: true },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: Date,
  lastLoginDate: Date,
  lastLoginIp: String,
  passwordChangedAt: Date,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  activeSessions: [sessionSchema]
}, { timestamps: true });

adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  this.passwordChangedAt = new Date();
  next();
});

adminSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

adminSchema.virtual('isLocked').get(function () {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

module.exports = mongoose.model('Admin', adminSchema);
