const mongoose = require('mongoose');
const { Question, DIFFICULTIES } = require('../models/Question');
const { CAREER_TRACKS } = require('../models/User');
const Session = require('../models/Session');
const Feedback = require('../models/Feedback');
const aiService = require('../services/aiService');
const AppError = require('../utils/AppError');

const CATEGORY_METADATA = {
  'Frontend Developer': {
    id: 'Frontend Developer',
    shortTopics: 'HTML, CSS, JavaScript, React',
    description: 'Practice semantic HTML, responsive CSS layouts, JavaScript internals, React, and web security.',
    color: 'blue',
  },
  'Backend Developer': {
    id: 'Backend Developer',
    shortTopics: 'Node.js, Express, APIs, MongoDB',
    description: 'Master REST APIs, Express middleware, JWT authentication, database indexing, and scalability.',
    color: 'emerald',
  },
  'Python Developer': {
    id: 'Python Developer',
    shortTopics: 'Python, DSA, OOP, FastAPI',
    description: 'Test data structures, decorators, generators, concurrency/GIL, OOP, and Python web services.',
    color: 'amber',
  },
  'Data Analyst': {
    id: 'Data Analyst',
    shortTopics: 'SQL, Excel, Power BI, Statistics',
    description: 'Solve SQL joins, window functions, data cleaning, A/B testing, and BI data modeling questions.',
    color: 'cyan',
  },
  'Machine Learning': {
    id: 'Machine Learning',
    shortTopics: 'ML, DL, NLP, Data Science',
    description: 'Review supervised learning, bias-variance tradeoff, TF-IDF, tree ensembles, and deep learning.',
    color: 'purple',
  },
  Cybersecurity: {
    id: 'Cybersecurity',
    shortTopics: 'Networking, OWASP, Linux, Crypto',
    description: 'Prepare for encryption, SQL injection, CSRF/XSS, TCP/SYN floods, IDOR, and Zero Trust.',
    color: 'rose',
  },
};

function sanitizeQuestion(q) {
  return {
    id: q._id,
    category: q.category,
    subtopic: q.subtopic,
    difficulty: q.difficulty,
    questionText: q.questionText,
    hints: q.hints || [],
  };
}

async function getCategories(req, res, next) {
  try {
    const counts = await Question.aggregate([
      {
        $group: {
          _id: '$category',
          questionCount: { $sum: 1 },
          subtopics: { $addToSet: '$subtopic' },
          difficulties: { $addToSet: '$difficulty' },
        },
      },
    ]);

    const countMap = new Map(counts.map((c) => [c._id, c]));

    const categories = CAREER_TRACKS.map((name) => {
      const meta = CATEGORY_METADATA[name];
      const stats = countMap.get(name);
      return {
        ...meta,
        title: name,
        questionCount: stats?.questionCount || 0,
        subtopics: (stats?.subtopics || []).sort(),
        difficulties: stats?.difficulties || [],
      };
    });

    res.json({
      success: true,
      categories,
    });
  } catch (err) {
    next(err);
  }
}

async function startSession(req, res, next) {
  try {
    const { category, questionCount, difficulty = 'All' } = req.body;

    if (!category || !CAREER_TRACKS.includes(category)) {
      throw new AppError('Please select a valid interview category.', 400);
    }

    const desiredCount = Math.min(
      15,
      Math.max(1, Number(questionCount) || req.user.preferences?.questionsPerSession || 10)
    );

    const query = { category };
    if (difficulty && difficulty !== 'All') {
      if (!DIFFICULTIES.includes(difficulty)) {
        throw new AppError('Invalid difficulty filter.', 400);
      }
      query.difficulty = difficulty;
    }

    let questions = await Question.find(query).lean();
    if (!questions.length) {
      throw new AppError(`No questions found for ${category} (${difficulty}).`, 404);
    }

    // Order cleanly: shuffle while keeping a balanced spread and recognizable starter question
    const starterQuestion = questions.find((q) =>
      q.questionText.toLowerCase().includes('let, const and var')
    );
    const others = questions.filter((q) => !starterQuestion || String(q._id) !== String(starterQuestion._id));
    for (let i = others.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [others[i], others[j]] = [others[j], others[i]];
    }
    const ordered = starterQuestion ? [starterQuestion, ...others] : others;
    const selected = ordered.slice(0, desiredCount);

    const session = await Session.create({
      userId: req.user._id,
      selectedCategory: category,
      difficultyFilter: difficulty,
      questionIds: selected.map((q) => q._id),
      totalQuestions: selected.length,
      questionsAnswered: 0,
      averageScore: 0,
      status: 'in_progress',
    });

    res.status(201).json({
      success: true,
      message: 'Mock interview session started.',
      session: {
        id: session._id,
        selectedCategory: session.selectedCategory,
        difficultyFilter: session.difficultyFilter,
        totalQuestions: session.totalQuestions,
        questionsAnswered: session.questionsAnswered,
        averageScore: session.averageScore,
        status: session.status,
        startedAt: session.startedAt,
        timerSeconds: req.user.preferences?.timerSeconds || 150,
      },
      questions: selected.map(sanitizeQuestion),
    });
  } catch (err) {
    next(err);
  }
}

async function getSessionDetails(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid session ID.', 400);
    }

    const session = await Session.findOne({ _id: id, userId: req.user._id }).lean();
    if (!session) {
      throw new AppError('Interview session not found.', 404);
    }

    const [questions, feedbacks] = await Promise.all([
      Question.find({ _id: { $in: session.questionIds } }).lean(),
      Feedback.find({ sessionId: session._id, userId: req.user._id }).lean(),
    ]);

    const questionMap = new Map(questions.map((q) => [String(q._id), q]));
    const orderedQuestions = session.questionIds
      .map((qid) => questionMap.get(String(qid)))
      .filter(Boolean)
      .map(sanitizeQuestion);

    const feedbackByQuestion = {};
    for (const fb of feedbacks) {
      feedbackByQuestion[String(fb.questionId)] = {
        id: fb._id,
        questionId: fb.questionId,
        submittedAnswer: fb.submittedAnswer,
        accuracyScore: fb.accuracyScore,
        accuracyLabel: fb.accuracyLabel,
        remarks: fb.remarks,
        correctConcepts: fb.correctConcepts,
        missingConcepts: fb.missingConcepts,
        weakAreas: fb.weakAreas,
        strengths: fb.strengths,
        suggestedImprovements: fb.suggestedImprovements,
        sampleAnswer: fb.sampleAnswer,
        evaluationMeta: fb.evaluationMeta,
        timedOut: fb.timedOut,
        createdAt: fb.createdAt,
      };
    }

    res.json({
      success: true,
      session: {
        id: session._id,
        selectedCategory: session.selectedCategory,
        difficultyFilter: session.difficultyFilter,
        totalQuestions: session.totalQuestions,
        questionsAnswered: session.questionsAnswered,
        averageScore: session.averageScore,
        status: session.status,
        startedAt: session.startedAt,
        completedAt: session.completedAt,
        timerSeconds: req.user.preferences?.timerSeconds || 150,
      },
      questions: orderedQuestions,
      feedbackByQuestion,
    });
  } catch (err) {
    next(err);
  }
}

async function completeSession(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid session ID.', 400);
    }

    const session = await Session.findOne({ _id: id, userId: req.user._id });
    if (!session) {
      throw new AppError('Interview session not found.', 404);
    }

    const feedbacks = await Feedback.find({ sessionId: session._id, userId: req.user._id });
    const answeredCount = feedbacks.length;
    const avg =
      answeredCount > 0
        ? Math.round(feedbacks.reduce((sum, f) => sum + f.accuracyScore, 0) / answeredCount)
        : 0;

    session.questionsAnswered = answeredCount;
    session.averageScore = avg;
    session.status = 'completed';
    session.completedAt = session.completedAt || new Date();
    await session.save();

    res.json({
      success: true,
      message: 'Interview session completed.',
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
    });
  } catch (err) {
    next(err);
  }
}

async function getQuestionById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid question ID.', 400);
    }

    const question = await Question.findById(id).lean();
    if (!question) {
      throw new AppError('Question not found.', 404);
    }

    res.json({
      success: true,
      question: sanitizeQuestion(question),
    });
  } catch (err) {
    next(err);
  }
}

async function submitAnswer(req, res, next) {
  try {
    const { sessionId, questionId, answer = '', timedOut = false } = req.body;

    if (!sessionId || !questionId) {
      throw new AppError('sessionId and questionId are required.', 400);
    }
    if (!mongoose.Types.ObjectId.isValid(sessionId) || !mongoose.Types.ObjectId.isValid(questionId)) {
      throw new AppError('Invalid sessionId or questionId format.', 400);
    }

    const session = await Session.findOne({ _id: sessionId, userId: req.user._id });
    if (!session) {
      throw new AppError('Interview session not found for your account.', 404);
    }

    const question = await Question.findById(questionId).lean();
    if (!question) {
      throw new AppError('Interview question not found.', 404);
    }

    const candidateAnswer = String(answer || '').trim();
    if (!candidateAnswer && !timedOut) {
      throw new AppError('Please enter your answer before submitting.', 400);
    }

    const evaluation = await aiService.evaluateAnswer({
      questionText: question.questionText,
      candidateAnswer,
      sampleAnswer: question.sampleAnswer,
      evaluationKeywords: question.evaluationKeywords,
      category: question.category,
      subtopic: question.subtopic,
      difficulty: question.difficulty,
    });

    const feedback = await Feedback.findOneAndUpdate(
      { sessionId: session._id, questionId: question._id },
      {
        userId: req.user._id,
        sessionId: session._id,
        questionId: question._id,
        submittedAnswer: candidateAnswer,
        accuracyScore: evaluation.score,
        accuracyLabel: evaluation.accuracy || 'Moderate',
        remarks: evaluation.remarks || '',
        correctConcepts: evaluation.correctConcepts || [],
        strengths: evaluation.strengths || [],
        missingConcepts: evaluation.missingConcepts || [],
        weakAreas: evaluation.weakAreas || [],
        suggestedImprovements: evaluation.suggestions || [],
        sampleAnswer: evaluation.sampleAnswer || question.sampleAnswer,
        evaluationMeta: evaluation.evaluationMeta || { method: 'local_nlp' },
        timedOut: Boolean(timedOut),
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    const allSessionFeedbacks = await Feedback.find({
      sessionId: session._id,
      userId: req.user._id,
    }).lean();

    const answeredCount = allSessionFeedbacks.length;
    const avgScore =
      answeredCount > 0
        ? Math.round(
            allSessionFeedbacks.reduce((sum, item) => sum + item.accuracyScore, 0) / answeredCount
          )
        : 0;

    session.questionsAnswered = answeredCount;
    session.averageScore = avgScore;
    if (answeredCount >= session.totalQuestions) {
      session.status = 'completed';
      session.completedAt = session.completedAt || new Date();
    }
    await session.save();

    res.json({
      success: true,
      message: timedOut
        ? 'Timer expired — answer evaluated and saved.'
        : 'Answer evaluated successfully.',
      feedback: {
        id: feedback._id,
        sessionId: session._id,
        questionId: question._id,
        questionText: question.questionText,
        category: question.category,
        subtopic: question.subtopic,
        difficulty: question.difficulty,
        submittedAnswer: feedback.submittedAnswer,
        score: feedback.accuracyScore,
        accuracy: feedback.accuracyLabel,
        conceptualAccuracy: evaluation.conceptualAccuracy ?? feedback.accuracyScore,
        remarks: feedback.remarks,
        correctConcepts: feedback.correctConcepts,
        missingConcepts: feedback.missingConcepts,
        weakAreas: feedback.weakAreas,
        strengths: feedback.strengths,
        suggestions: feedback.suggestedImprovements,
        sampleAnswer: feedback.sampleAnswer,
        evaluationMeta: feedback.evaluationMeta,
        timedOut: feedback.timedOut,
        createdAt: feedback.createdAt,
      },
      session: {
        id: session._id,
        selectedCategory: session.selectedCategory,
        totalQuestions: session.totalQuestions,
        questionsAnswered: session.questionsAnswered,
        averageScore: session.averageScore,
        status: session.status,
        completedAt: session.completedAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getHistory(req, res, next) {
  try {
    const { category, status, minScore, maxScore, dateFrom, dateTo, search } = req.query;

    const filter = { userId: req.user._id };
    if (category && category !== 'All') {
      filter.selectedCategory = category;
    }
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (minScore !== undefined && minScore !== '') {
      filter.averageScore = { ...(filter.averageScore || {}), $gte: Number(minScore) };
    }
    if (maxScore !== undefined && maxScore !== '') {
      filter.averageScore = { ...(filter.averageScore || {}), $lte: Number(maxScore) };
    }
    if (dateFrom || dateTo) {
      filter.startedAt = {};
      if (dateFrom) {
        const from = new Date(dateFrom);
        if (!Number.isNaN(from.getTime())) filter.startedAt.$gte = from;
      }
      if (dateTo) {
        const to = new Date(dateTo);
        if (!Number.isNaN(to.getTime())) {
          to.setHours(23, 59, 59, 999);
          filter.startedAt.$lte = to;
        }
      }
      if (!Object.keys(filter.startedAt).length) delete filter.startedAt;
    }
    if (search && String(search).trim()) {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.selectedCategory = new RegExp(escaped, 'i');
    }

    const sessions = await Session.find(filter).sort({ startedAt: -1 }).lean();

    res.json({
      success: true,
      sessions: sessions.map((s) => ({
        id: s._id,
        selectedCategory: s.selectedCategory,
        difficultyFilter: s.difficultyFilter || 'All',
        totalQuestions: s.totalQuestions,
        questionsAnswered: s.questionsAnswered,
        averageScore: s.averageScore,
        status: s.status,
        startedAt: s.startedAt,
        completedAt: s.completedAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCategories,
  startSession,
  getSessionDetails,
  completeSession,
  getQuestionById,
  submitAnswer,
  getHistory,
};
