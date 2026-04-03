// ════════════════════════════════════════
// CertiCheck — Certificate Model
// models/Certificate.js
// BSc CS Project · Sonai College · 2025
// ════════════════════════════════════════

const mongoose = require('mongoose');

const CertificateSchema = new mongoose.Schema(
  {
    // Auto-generated unique ID like CC-2025-001
    certId: {
      type: String,
      required: [true, 'Certificate ID is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^CC-\d{4}-\d{3,}$/, 'Invalid Certificate ID format. Use CC-YYYY-NNN']
    },

    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name must be under 100 characters']
    },

    course: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [150, 'Course name too long']
    },

    institute: {
      type: String,
      required: [true, 'Institute name is required'],
      trim: true,
      maxlength: [200, 'Institute name too long']
    },

    year: {
      type: String,
      required: [true, 'Year of passing is required'],
      match: [/^\d{4}$/, 'Year must be a 4-digit number like 2025']
    },

    grade: {
      type: String,
      default: 'N/A',
      trim: true,
      maxlength: [20, 'Grade field too long']
    },

    type: {
      type: String,
      enum: [
        'Degree Certificate',
        'Marksheet',
        'Training Certificate',
        'Course Completion',
        'Bonafide Certificate'
      ],
      default: 'Degree Certificate'
    },

    issueDate: {
      type: Date,
      default: Date.now
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true // adds createdAt and updatedAt automatically
  }
);

// ── Index for fast lookups by certId ──
CertificateSchema.index({ certId: 1 });

// ── Virtual: formatted date ──
CertificateSchema.virtual('formattedDate').get(function () {
  return this.issueDate.toISOString().split('T')[0];
});

// ── toJSON: include virtuals, remove __v ──
CertificateSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    delete ret.id;
    return ret;
  }
});

module.exports = mongoose.model('Certificate', CertificateSchema);
