// ════════════════════════════════════════
// CertiCheck — Certificate Routes
// routes/certificates.js
// BSc CS Project · Sonai College · 2025
// ════════════════════════════════════════

const express  = require('express');
const router   = express.Router();
const Certificate = require('../models/Certificate');
const Stats       = require('../models/Stats');

/* ────────────────────────────────────────
   HELPER — Auto-generate Certificate ID
   Format: CC-YYYY-NNN
   ──────────────────────────────────────── */
async function generateCertId() {
  const year  = new Date().getFullYear();
  const count = await Certificate.countDocuments();
  const num   = (count + 1).toString().padStart(3, '0');
  return `CC-${year}-${num}`;
}

/* ────────────────────────────────────────
   GET /api/certificates
   Returns all certificates (newest first)
   ──────────────────────────────────────── */
router.get('/', async (req, res, next) => {
  try {
    const certs = await Certificate.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: certs.length,
      data: certs
    });
  } catch (err) {
    next(err);
  }
});

/* ────────────────────────────────────────
   GET /api/certificates/verify/:id
   Verify a certificate by its certId
   Also increments the global verify counter
   ──────────────────────────────────────── */
router.get('/verify/:id', async (req, res, next) => {
  try {
    const certId = req.params.id.trim().toUpperCase();

    // Increment verify counter in DB
    await Stats.findOneAndUpdate(
      {},
      { $inc: { verifyCount: 1 } },
      { upsert: true, new: true }
    );

    // Find certificate
    const cert = await Certificate.findOne({ certId, isActive: true });

    if (!cert) {
      return res.status(404).json({
        success: false,
        found: false,
        message: `No certificate found for ID: ${certId}. It may be fake or duplicate.`
      });
    }

    res.json({
      success: true,
      found: true,
      message: 'Certificate is authentic ✓',
      data: cert
    });
  } catch (err) {
    next(err);
  }
});

/* ────────────────────────────────────────
   POST /api/certificates
   Add a new certificate (Admin only)
   ──────────────────────────────────────── */
router.post('/', async (req, res, next) => {
  try {
    const { name, course, institute, year, grade, type, issueDate } = req.body;

    // Generate unique ID
    const certId = await generateCertId();

    const cert = await Certificate.create({
      certId,
      name,
      course,
      institute,
      year,
      grade,
      type,
      issueDate: issueDate || Date.now()
    });

    res.status(201).json({
      success: true,
      message: `Certificate created: ${certId}`,
      data: cert
    });
  } catch (err) {
    next(err);
  }
});

/* ────────────────────────────────────────
   DELETE /api/certificates/:id
   Soft-delete a certificate by certId
   ──────────────────────────────────────── */
router.delete('/:id', async (req, res, next) => {
  try {
    const certId = req.params.id.trim().toUpperCase();

    const cert = await Certificate.findOneAndUpdate(
      { certId },
      { isActive: false },
      { new: true }
    );

    if (!cert) {
      return res.status(404).json({
        success: false,
        message: `Certificate ${certId} not found`
      });
    }

    res.json({
      success: true,
      message: `Certificate ${certId} deleted`
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
