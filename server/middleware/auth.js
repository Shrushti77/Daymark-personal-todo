const jwt = require('jsonwebtoken');
const store = require('../store');

const COOKIE_NAME = 'daymark_session';

function resolveOptionalAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    req.user = null;
    return next();
  }

  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'daymark' });
  } catch {
    res.clearCookie(COOKIE_NAME, cookieOptions());
    req.user = null;
    return next();
  }

  store.findUserById(claims.sub)
    .then((user) => {
      if (!user) res.clearCookie(COOKIE_NAME, cookieOptions());
      req.user = user || null;
      next();
    })
    .catch(next);
}

async function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: { message: 'Please sign in to continue.' } });
  }

  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'daymark' });
  } catch {
    res.clearCookie(COOKIE_NAME, cookieOptions());
    return res.status(401).json({ error: { message: 'Your session has expired. Please sign in again.' } });
  }

  try {
    const user = await store.findUserById(claims.sub);
    if (!user) {
      res.clearCookie(COOKIE_NAME, cookieOptions());
      return res.status(401).json({ error: { message: 'Your session is no longer valid. Please sign in again.' } });
    }
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  };
}

module.exports = { requireAuth, resolveOptionalAuth, COOKIE_NAME, cookieOptions };
