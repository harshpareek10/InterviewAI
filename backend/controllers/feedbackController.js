const mongoose = require('mongoose');
const Feedback = require('../models/Feedback');
const Session = require('../models/Session');
const AppError = require('../utils/AppError');

function formatFeedback(fb) {
  return {
    id: fb._id,
    sessionId: fb.sessionId?._id || fb.sessionId,
    category: fb.questionId?.category || fb.sessionId?.selectedCategory || '',
    subtopic: fb.questionId?.subtopic || '',
    difficulty: fb.questionId?.difficulty || '',
    questionId: fb.questionId?._id || fb.questionId,
    questionText: fb.questionId?.questionText || '',
    submittedAnswer: fb.submittedAnswer,
    score: fb.accuracyScore,
    accuracy: fb.accuracyLabel || 'Moderate',
    remarks: fb.remarks,
    correctConcepts: fb.correctConcepts || [],
    strengths: fb.strengths || [],
    missingConcepts: fb.missingConcepts || [],
    weakAreas: fb.weakAreas || [],
    suggestions: fb.suggestedImprovements || [],
    sampleAnswer: fb.sampleAnswer || fb.questionId?.sampleAnswer || '',
    evaluationMeta: fb.evaluationMeta || {},
    timedOut: Boolean(fb.timedOut),
    createdAt: fb.createdAt,
  };
}

async function getFeedbackById(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid feedback or session identifier.', 400);
    }

    // 1. Try matching a Feedback document directly
    const singleFeedback = await Feedback.findOne({ _id: id, userId })
      .populate('questionId', 'category subtopic difficulty questionText sampleAnswer')
      .populate('sessionId', 'selectedCategory totalQuestions questionsAnswered averageScore status startedAt completedAt')
      .lean();

    if (singleFeedback) {
      const siblingFeedbacks = await Feedback.find({
        sessionId: singleFeedback.sessionId._id,
        userId,
      })
        .populate('questionId', 'category subtopic difficulty questionText sampleAnswer')
        .sort({ createdAt: 1 })
        .lean();

      return res.json({
        success: true,
        mode: 'feedback',
        session: singleFeedback.sessionId,
        feedback: formatFeedback(singleFeedback),
        sessionFeedbacks: siblingFeedbacks.map(formatFeedback),
      });
    }

    // 2. Try matching a Session document so History -> Review Feedback works by session ID
    const session = await Session.findOne({ _id: id, userId }).lean();
    if (!session) {
      throw new AppError('Feedback record or session not found.', 404);
    }

    const sessionFeedbacks = await Feedback.find({ sessionId: session._id, userId })
      .populate('questionId', 'category subtopic difficulty questionText sampleAnswer')
      .sort({ createdAt: 1 })
      .lean();

    if (!sessionFeedbacks.length) {
      return res.json({
        success: true,
        mode: 'session',
        session: {
          id: session._id,
          selectedCategory: session.selectedCategory,
          totalQuestions: session.totalQuestions,
          questionsAnswered: session.questionsAnswered,
          averageScore: session.averageScore,
          status: session.status,
          startedAt: session.startedAt,
          completedAt: session.completedAt,
        },
        feedback: null,
        sessionFeedbacks: [],
      });
    }

    res.json({
      success: true,
      mode: 'session',
      session: {
        id: session._id,
        selectedCategory: session.selectedCategory,
        totalQuestions: session.totalQuestions,
        questionsAnswered: session.questionsAnswered,
        averageScore: session.averageScore,
        status: session.status,
        startedAt: session.startedAt,
        completedAt: session.completedAt,
      },
      feedback: formatFeedback(sessionFeedbacks[0]),
      sessionFeedbacks: sessionFeedbacks.map(formatFeedback),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getFeedbackById,
};
