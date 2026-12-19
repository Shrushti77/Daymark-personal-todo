const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const store = require('../store');
const { COOKIE_NAME, cookieOptions } = require('../middleware/auth');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SESSION_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function publicUser(user) {
  return {
    id: String(user._id ?? user.id),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function setSession(res, user) {
  const token = jwt.sign(
    { sub: String(user._id ?? user.id) },
    process.env.JWT_SECRET,
    { expiresIn: '7d', issuer: 'daymark' },
  );
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: SESSION_AGE_MS });
}

async function register(req, res, next) {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2 || name.length > 60) {
    return res.status(400).json({ error: { message: 'Your name must be between 2 and 60 characters.' } });
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: { message: 'Enter a valid email address.' } });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: { message: 'Use a password between 8 and 128 characters.' } });
  }

  try {
    const existing = await store.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: { message: 'An account with this email already exists.' } });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await store.createUser({ name, email, passwordHash });
    setSession(res, user);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: { message: 'An account with this email already exists.' } });
    }
    next(error);
  }
}

async function login(req, res, next) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ error: { message: 'Enter your email and password.' } });
  }

  try {
    const user = await store.findUserByEmail(email, { withPassword: true });
    const passwordHash = user?.passwordHash;
    const validPassword = passwordHash ? await bcrypt.compare(password, passwordHash) : false;
    if (!user || !validPassword) {
      return res.status(401).json({ error: { message: 'That email and password combination did not match.' } });
    }
    setSession(res, user);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

function logout(_req, res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
  return res.json({ success: true });
}

function currentUser(req, res) {
  return res.json({ user: req.user ? publicUser(req.user) : null });
}

module.exports = { register, login, logout, currentUser, publicUser };
