'use strict';

const router   = require('express').Router();
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');
const { Document, Application } = require('../models');
const { protect } = require('../middleware/authMiddleware');

// Every route here requires a logged-in staff member
router.use(protect);

// Where files live. On Render, point UPLOAD_DIR at a persistent disk (e.g. /var/data/uploads)
const UPLOAD_ROOT = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads'));

// Turn a stored path into an absolute path, but ONLY if it is inside UPLOAD_ROOT
const resolveSafe = (stored) => {
  const abs = path.isAbsolute(stored)
    ? path.resolve(stored)
    : path.resolve(UPLOAD_ROOT, stored);
  return abs.startsWith(UPLOAD_ROOT + path.sep) ? abs : null;
};

// IDs in the URL must be plain numbers (blocks "../" tricks)
const mustBeNumber = (req, res, next, val) =>
  /^\d+$/.test(val) ? next() : res.status(400).json({ message: 'Invalid id' });
router.param('applicationId', mustBeNumber);
router.param('docId', mustBeNumber);

const requireApplication = async (req, res, next) => {
  try {
    const app = await Application.findByPk(req.params.applicationId);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    next();
  } catch (err) { next(err); }
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(UPLOAD_ROOT, String(req.params.applicationId));
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const safe = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safe}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    allowed.includes(file.mimetype) ? cb(null, true) : cb(new Error('Only PDF and image files are allowed'));
  },
});

// Wrapper so upload errors come back as a clean 400 instead of a 500
const uploadFiles = (req, res, next) => {
  upload.array('files', 10)(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
};

const removeFiles = (files = []) =>
  files.forEach((f) => { try { fs.unlinkSync(f.path); } catch { /* already gone */ } });

// GET /api/documents/download/:docId  — protected file download
router.get('/download/:docId', async (req, res) => {
  try {
    const doc = await Document.findByPk(req.params.docId);
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    const abs = resolveSafe(doc.file_path);
    if (!abs || !fs.existsSync(abs))
      return res.status(404).json({ message: 'File is missing on the server' });

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      `inline; filename*=UTF-8''${encodeURIComponent(doc.original_filename || 'document')}`
    );
    res.sendFile(abs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/documents/:applicationId  — list (server file paths are never sent to the browser)
router.get('/:applicationId', async (req, res) => {
  try {
    const docs = await Document.findAll({
      where: { application_id: req.params.applicationId },
      attributes: { exclude: ['file_path'] },
      order: [['uploaded_at', 'DESC']],
    });
    res.json(docs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/documents/:applicationId  — upload one or more files
router.post('/:applicationId', requireApplication, uploadFiles, async (req, res) => {
  try {
    if (!req.files?.length) return res.status(400).json({ message: 'No files uploaded' });
    const { doc_type, source = 'digital_upload' } = req.body;

    const docs = await Document.bulkCreate(
      req.files.map((f) => ({
        application_id:    req.params.applicationId,
        doc_type,
        source,
        file_path:         path.relative(UPLOAD_ROOT, f.path), // relative, not the full server path
        original_filename: f.originalname,
      })),
      { validate: true }
    );
    res.status(201).json(docs.map((d) => {
      const { file_path, ...safe } = d.toJSON();
      return safe;
    }));
  } catch (err) {
    removeFiles(req.files); // don't leave orphaned files if the DB insert failed
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/documents/:applicationId/:docId
router.delete('/:applicationId/:docId', async (req, res) => {
  try {
    const doc = await Document.findOne({
      where: { id: req.params.docId, application_id: req.params.applicationId },
    });
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    const abs = resolveSafe(doc.file_path);
    if (abs && fs.existsSync(abs)) fs.unlinkSync(abs);
    await doc.destroy();
    res.json({ message: 'Document removed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;