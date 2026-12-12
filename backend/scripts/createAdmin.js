'use strict';

/**
 * FleetCore admin recovery tool (run on the server/your PC, never exposed over HTTP)
 *
 *   List all users:
 *     node scripts/createAdmin.js --list
 *
 *   Create an admin, or reset password + reactivate if the email already exists:
 *     node scripts/createAdmin.js "Full Name" you@company.co.za "NewStrongPassword"
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/db');
const { User } = require('../models');

const run = async () => {
  const [a, b, c] = process.argv.slice(2);

  if (a === '--list') {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'is_active'],
      order: [['id', 'ASC']],
      raw: true,
    });
    console.table(users);
    return;
  }

  if (!a || !b || !c) {
    console.log('Usage:\n  node scripts/createAdmin.js --list\n  node scripts/createAdmin.js "Full Name" email password');
    return;
  }
  if (c.length < 8) {
    console.log('Password must be at least 8 characters.');
    return;
  }

  const passwordHash = await bcrypt.hash(c, 12);
  const existing = await User.findOne({ where: { email: b } });

  if (existing) {
    await existing.update({ name: a, passwordHash, role: 'admin', is_active: true });
    console.log(`Updated ${b}: password reset, role=admin, account active.`);
  } else {
    await User.create({ name: a, email: b, passwordHash, role: 'admin', is_active: true });
    console.log(`Created admin ${b}.`);
  }
};

run()
  .catch((err) => { console.error('Failed:', err.message); process.exitCode = 1; })
  .finally(() => sequelize.close());