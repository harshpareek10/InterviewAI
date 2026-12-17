const mongoose = require('mongoose');
const { CAREER_TRACKS } = require('./User');

const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

const questionSchema = new mongoose.Schema({
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: CAREER_TRACKS,
    index: true,
  },
  subtopic: {
    type: String,
    required: [true, 'Subtopic is required'],
    trim: true,
  },
  difficulty: {
    type: String,
    required: [true, 'Difficulty level is required'],
    enum: DIFFICULTIES,
    index: true,
  },
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
  },
  hints: {
    type: [String],
    default: [],
  },
  sampleAnswer: {
    type: String,
    required: [true, 'Sample answer is required'],
    trim: true,
  },
  evaluationKeywords: {
    type: [String],
    required: [true, 'Evaluation keywords are required'],
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.length > 0,
      message: 'At least one evaluation keyword is required',
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

questionSchema.index({ category: 1, difficulty: 1 });
questionSchema.index({ questionText: 'text', subtopic: 'text' });

module.exports = {
  Question: mongoose.model('Question', questionSchema),
  DIFFICULTIES,
};
