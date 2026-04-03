// ════════════════════════════════════════
// CertiCheck — Stats Route
// routes/stats.js
// BSc CS Project · Sonai College · 2025
// ════════════════════════════════════════

const express = require('express');
const router  = express.Router();
const Certificate = require('../models/Certificate');
const Stats       = require('../models/Stats');

/* ────────────────────────────────────────
   GET /api/stats
   Returns total certs + verify count
   ──────────────────────────────────────── */
router.get('/', async (req, res, next) => {
  try {
    const [totalCerts, statsDoc] = await Promise.all([
      Certificate.countDocuments({ isActive: true }),
      Stats.findOne()
    ]);

    res.json({
      success: true,
      data: {
        totalCertificates: totalCerts,
        verifyCount: statsDoc ? statsDoc.verifyCount : 0
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
