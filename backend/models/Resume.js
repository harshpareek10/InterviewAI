const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  fileName: {
    type: String,
    default: 'resume.pdf',
    trim: true,
  },
  extractedSkills: {
    type: [String],
    default: [],
  },
  missingSkills: {
    type: [String],
    default: [],
  },
  recommendedSkills: {
    type: [String],
    default: [],
  },
  experienceHighlights: {
    type: [String],
    default: [],
  },
  projectHighlights: {
    type: [String],
    default: [],
  },
  targetRole: {
    type: String,
    required: true,
    trim: true,
  },
  resumeScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  recommendations: {
    type: [String],
    default: [],
  },
  disclaimer: {
    type: String,
    default:
      'Approximate skill-match indicator based on PDF text extraction and role skills; not a guarantee of recruitment outcome.',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

resumeSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Resume', resumeSchema);
