const bcrypt = require('bcryptjs');
const store = require('../store');
const { publicUser } = require('./auth.controller');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function updateProfile(req, res, next) {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

  if (name.length < 2 || name.length > 60) {
    return res.status(400).json({ error: { message: 'Your name must be between 2 and 60 characters.' } });
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: { message: 'Enter a valid email address.' } });
  }

  try {
    const existing = await store.findUserByEmail(email);
    const currentId = String(req.user._id ?? req.user.id);
    if (existing && String(existing._id ?? existing.id) !== currentId) {
      return res.status(409).json({ error: { message: 'That email address is already in use.' } });
    }
    const updated = await store.updateUser(currentId, { name, email });
    if (!updated) return res.status(404).json({ error: { message: 'Account not found.' } });
    return res.json({ user: publicUser(updated) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: { message: 'That email address is already in use.' } });
    }
    next(error);
  }
}

async function changePassword(req, res, next) {
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: { message: 'Enter your current password and a new password.' } });
  }
  if (newPassword.length < 8 || newPassword.length > 128) {
    return res.status(400).json({ error: { message: 'Your new password must be between 8 and 128 characters.' } });
  }

  try {
    const userId = String(req.user._id ?? req.user.id);
    const user = await store.findUserById(userId, { withPassword: true });
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(400).json({ error: { message: 'Your current password is not correct.' } });
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({ error: { message: 'Choose a new password you have not used for this account.' } });
    }
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await store.updatePassword(userId, passwordHash);
    return res.json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    next(error);
  }
}

module.exports = { updateProfile, changePassword };
