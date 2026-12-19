require('dotenv').config();

const crypto = require('node:crypto');
const { connectDatabase } = require('./db');
const app = require('./app');

if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production.');
  }
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
  console.warn('[security] No JWT_SECRET configured; using an ephemeral development secret.');
}

const port = Number(process.env.PORT) || 4000;

connectDatabase()
  .then(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`[server] Daymark API listening on 0.0.0.0:${port}`);
    });
  })
  .catch((error) => {
    console.error('[database] Unable to start:', error.message);
    process.exit(1);
  });
