'use strict';

const router   = require('express').Router();
const bcrypt   = require('bcryptjs');
const { User } = require('../models');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Every route here: must be logged in AND be an admin
router.use(protect, adminOnly);

const publicFields = ['id', 'name', 'email', 'role', 'is_active', 'created_at'];

// GET /api/staff
router.get('/', async (req, res) => {
  try {
    const staff = await User.findAll({
      attributes: publicFields,
      order: [['name', 'ASC']],
    });
    res.json(staff);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/staff  — admin creates a new staff member
router.post('/', async (req, res) => {
  try {
    const { name, email, password, role = 'clerk' } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required' });
    if (password.length < 8)
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    if (!['admin', 'clerk'].includes(role))
      return res.status(400).json({ message: 'Role must be admin or clerk' });
    if (await User.findOne({ where: { email } }))
      return res.status(400).json({ message: 'A staff member with that email already exists' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, role });
    res.status(201).json({
      id: user.id, name: user.name, email: user.email,
      role: user.role, is_active: user.is_active,
    });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PATCH /api/staff/:id  — change name, role, or active status
router.patch('/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Staff member not found' });

    const { name, role, is_active } = req.body;

    // Stop an admin locking themselves out
    if (user.id === req.user.id) {
      if (role && role !== 'admin')
        return res.status(400).json({ message: 'You cannot remove your own admin role' });
      if (is_active === false)
        return res.status(400).json({ message: 'You cannot deactivate your own account' });
    }
    if (role && !['admin', 'clerk'].includes(role))
      return res.status(400).json({ message: 'Role must be admin or clerk' });

    await user.update({
      ...(name !== undefined      && { name }),
      ...(role !== undefined      && { role }),
      ...(is_active !== undefined && { is_active }),
    });
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role, is_active: user.is_active });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PATCH /api/staff/:id/password  — admin resets a staff member's password
router.patch('/:id/password', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 8)
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Staff member not found' });
    await user.update({ passwordHash: await bcrypt.hash(password, 12) });
    res.json({ message: 'Password updated' });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

module.exports = router;
