const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true,
    index: true,
  },
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true,
  },
  submittedAnswer: {
    type: String,
    default: '',
    trim: true,
  },
  accuracyScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  remarks: {
    type: String,
    default: '',
  },
  accuracyLabel: {
    type: String,
    default: 'Needs Improvement',
  },
  correctConcepts: {
    type: [String],
    default: [],
  },
  strengths: {
    type: [String],
    default: [],
  },
  missingConcepts: {
    type: [String],
    default: [],
  },
  weakAreas: {
    type: [String],
    default: [],
  },
  suggestedImprovements: {
    type: [String],
    default: [],
  },
  sampleAnswer: {
    type: String,
    default: '',
  },
  evaluationMeta: {
    method: { type: String, default: 'local_nlp' },
    keywordCoverage: { type: Number, default: 0 },
    semanticSimilarity: { type: Number, default: 0 },
    completeness: { type: Number, default: 0 },
  },
  timedOut: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

feedbackSchema.index({ sessionId: 1, questionId: 1 }, { unique: true });
feedbackSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
