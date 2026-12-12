'use strict';

const { Sequelize } = require('sequelize');
require('dotenv').config();

// Hosted MySQL (Aiven etc.) requires an encrypted connection.
//  - DB_SSL_CA: contents of Aiven's "CA certificate" -> encrypted AND verified (best)
//  - DB_SSL=true: encrypted, certificate not verified (quick way to get connected)
//  - neither set: plain connection (local MySQL on your PC)
const buildSsl = () => {
  if (process.env.DB_SSL_CA) {
    return { ca: process.env.DB_SSL_CA.replace(/\\n/g, '\n'), rejectUnauthorized: true };
  }
  if (process.env.DB_SSL === 'true') {
    return { rejectUnauthorized: false };
  }
  return undefined;
};

const ssl = buildSsl();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host:    process.env.DB_HOST,
    port:    Number(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    logging: false,
    dialectOptions: {
      connectTimeout: 20000,
      ...(ssl && { ssl }),
    },
    // Hosted databases drop idle connections, so recycle them quickly
    pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL Connected Successfully');
  } catch (error) {
    console.error('MySQL connection error:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };