// ════════════════════════════════════════
// CertiCheck — Stats Model
// models/Stats.js
// BSc CS Project · Sonai College · 2025
// ════════════════════════════════════════

const mongoose = require('mongoose');

// Single document that stores global stats
const StatsSchema = new mongoose.Schema({
  verifyCount: {
    type: Number,
    default: 0
  }
});

module.exports = mongoose.model('Stats', StatsSchema);
