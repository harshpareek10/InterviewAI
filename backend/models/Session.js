const mongoose = require('mongoose');
const { CAREER_TRACKS } = require('./User');

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  selectedCategory: {
    type: String,
    required: true,
    enum: CAREER_TRACKS,
  },
  difficultyFilter: {
    type: String,
    default: 'All',
  },
  questionIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
    },
  ],
  totalQuestions: {
    type: Number,
    required: true,
    min: 1,
  },
  questionsAnswered: {
    type: Number,
    default: 0,
    min: 0,
  },
  averageScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  status: {
    type: String,
    enum: ['in_progress', 'completed'],
    default: 'in_progress',
    index: true,
  },
  startedAt: {
    type: Date,
    default: Date.now,
  },
  completedAt: {
    type: Date,
    default: null,
  },
});

sessionSchema.index({ userId: 1, startedAt: -1 });

module.exports = mongoose.model('Session', sessionSchema);
