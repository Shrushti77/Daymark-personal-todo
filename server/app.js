const express = require('express');
const cookieParser = require('cookie-parser');
const fs = require('node:fs');
const path = require('node:path');
const store = require('./store');
const authRoutes = require('./routes/auth.routes');
const taskRoutes = require('./routes/tasks.routes');
const profileRoutes = require('./routes/profile.routes');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    res.setHeader('Cache-Control', 'no-store');
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', persistence: store.mongoEnabled ? 'mongodb' : 'development-memory' });
});
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/profile', profileRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: { message: 'API route not found.' } });
});

const clientBuild = path.resolve(__dirname, '../dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(path.join(clientBuild, 'index.html'))) {
  app.use(express.static(clientBuild, { index: false, maxAge: '1h' }));
  app.get('*', (_req, res) => res.sendFile(path.join(clientBuild, 'index.html')));
}

app.use((error, _req, res, _next) => {
  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ error: { message: 'That request is too large.' } });
  }
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'The request body must be valid JSON.' } });
  }
  if (error?.code === 11000) {
    return res.status(409).json({ error: { message: 'That value is already in use.' } });
  }
  if (error?.name === 'ValidationError') {
    return res.status(400).json({ error: { message: 'Some submitted details are not valid.' } });
  }
  console.error('[api error]', error);
  return res.status(500).json({ error: { message: 'Something went wrong. Please try again.' } });
});

module.exports = app;
