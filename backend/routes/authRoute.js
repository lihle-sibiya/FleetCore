'use strict';

const router      = require('express').Router();
const bcrypt      = require('bcryptjs');
const jwt         = require('jsonwebtoken');
const { User }    = require('../models');
const { protect } = require('../middleware/authMiddleware');

const sign     = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const safeUser = (u, token) => ({ id: u.id, name: u.name, email: u.email, role: u.role, token });

// POST /api/auth/setup
// One-time bootstrap: creates the FIRST admin only. Refuses once any user exists.
// After that, admins create staff from the Staff page (POST /api/staff).
router.post('/setup', async (req, res) => {
  try {
    if ((await User.count()) > 0)
      return res.status(403).json({ message: 'Setup already completed' });
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 8)
      return res.status(400).json({ message: 'Name, email and a password of 8+ characters are required' });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, role: 'admin' });
    res.status(201).json(safeUser(user, sign(user.id)));
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      return res.status(401).json({ message: 'Invalid credentials' });
    if (!user.is_active)
      return res.status(403).json({ message: 'This account has been deactivated. Contact your admin.' });
    res.json(safeUser(user, sign(user.id)));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => res.json(req.user));

module.exports = router;
