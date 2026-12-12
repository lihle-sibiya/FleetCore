'use strict';

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const rateLimit  = require('express-rate-limit');
const path       = require('path');
const { connectDB } = require('./config/db');
require('./models');

const app = express();

// Render sits behind a proxy. Without this, every visitor looks like the same IP,
// so 10 failed logins by anyone would lock EVERYONE out of the login.
app.set('trust proxy', 1);

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// General limiter for all API routes
const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });

// Strict limiter for sign-in: 10 FAILED attempts per 15 min per IP
// (successful logins are not counted)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 4,
  skipSuccessfulRequests: true,
  message: { message: 'Too many failed sign-in attempts. Try again in 15 minutes.' },
});

// NOTE: uploaded documents are NOT served statically any more.
// They are only available through GET /api/documents/download/:id (login required).

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth/login',   loginLimiter);   // must come before the /api/auth mount
app.use('/api/auth',         apiLimiter, require('./routes/authRoute'));
app.use('/api/dealerships',  apiLimiter, require('./routes/dealershipsRoute'));
app.use('/api/customers',    apiLimiter, require('./routes/customersRoute'));
app.use('/api/vehicles',     apiLimiter, require('./routes/vehiclesRoute'));
app.use('/api/applications', apiLimiter, require('./routes/applicationsRoute'));
app.use('/api/documents',    apiLimiter, require('./routes/documentsRoute'));
app.use('/api/invoices',     apiLimiter, require('./routes/invoicesRoute'));
app.use('/api/dashboard',    apiLimiter, require('./routes/dashboardRoute'));
app.use('/api/staff',        apiLimiter, require('./routes/staffRoute'));

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_, res) =>
  res.json({ status: 'ok', time: new Date(), app: 'FleetCore' })
);

// ── Serve React frontend (PRODUCTION BUILD) ──────────────────────────────────
const frontendPath = path.join(__dirname, 'dist');
app.use(express.static(frontendPath));

// Any GET that is not /api returns the React app (client-side routing)
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// ── Catch-all for undefined routes ───────────────────────────────────────────
app.use((req, res) =>
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found` })
);

// ── Global error handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error', error: err.message });
});

// ── Start ────────────────────────────────────────────────────────────────────
connectDB().then(() => {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`🚀 FleetCore API running on port ${PORT}`));

  const { startReminderJob } = require('./jobs/reminderCronJob');
  startReminderJob();
}).catch((err) => {
  console.error('Database connection error:', err);
  process.exit(1);
});