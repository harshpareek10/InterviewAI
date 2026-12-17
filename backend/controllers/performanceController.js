const Session = require('../models/Session');
const Feedback = require('../models/Feedback');
const { CAREER_TRACKS } = require('../models/User');

async function getPerformance(req, res, next) {
  try {
    const userId = req.user._id;

    const [sessions, feedbacks] = await Promise.all([
      Session.find({ userId }).sort({ startedAt: -1 }).lean(),
      Feedback.find({ userId }).populate('questionId', 'category subtopic difficulty').lean(),
    ]);

    const totalInterviews = sessions.length;
    const completedInterviews = sessions.filter((s) => s.status === 'completed').length;
    const questionsAnswered = feedbacks.length;

    const averageScore =
      questionsAnswered > 0
        ? Math.round(feedbacks.reduce((sum, f) => sum + f.accuracyScore, 0) / questionsAnswered)
        : 0;

    const practicedCategoriesSet = new Set(sessions.map((s) => s.selectedCategory));
    const categoriesPractised = practicedCategoriesSet.size;

    const correctCount = feedbacks.filter((f) => f.accuracyScore >= 75).length;
    const partialCount = feedbacks.filter((f) => f.accuracyScore >= 45 && f.accuracyScore < 75).length;
    const incorrectCount = feedbacks.filter((f) => f.accuracyScore < 45).length;

    // Group performance by category
    const categoryBuckets = new Map();
    for (const s of sessions) {
      if (!categoryBuckets.has(s.selectedCategory)) {
        categoryBuckets.set(s.selectedCategory, {
          category: s.selectedCategory,
          sessionsCount: 0,
          scores: [],
        });
      }
      categoryBuckets.get(s.selectedCategory).sessionsCount += 1;
    }

    const subtopicBuckets = new Map();
    const strengthFreq = new Map();
    const missingFreq = new Map();

    for (const fb of feedbacks) {
      const cat = fb.questionId?.category;
      const subtopic = fb.questionId?.subtopic;

      if (cat) {
        if (!categoryBuckets.has(cat)) {
          categoryBuckets.set(cat, { category: cat, sessionsCount: 0, scores: [] });
        }
        categoryBuckets.get(cat).scores.push(fb.accuracyScore);
      }

      if (subtopic) {
        if (!subtopicBuckets.has(subtopic)) {
          subtopicBuckets.set(subtopic, { subtopic, category: cat || '', scores: [] });
        }
        subtopicBuckets.get(subtopic).scores.push(fb.accuracyScore);
      }

      if (fb.accuracyScore >= 70) {
        for (const st of fb.strengths || []) {
          strengthFreq.set(st, (strengthFreq.get(st) || 0) + 1);
        }
      }
      if (fb.accuracyScore < 80) {
        for (const ms of fb.missingConcepts || []) {
          missingFreq.set(ms, (missingFreq.get(ms) || 0) + 1);
        }
      }
    }

    const categoryPerformance = Array.from(categoryBuckets.values())
      .map((item) => ({
        category: item.category,
        sessionsCount: item.sessionsCount,
        questionsAnswered: item.scores.length,
        averageScore: item.scores.length
          ? Math.round(item.scores.reduce((a, b) => a + b, 0) / item.scores.length)
          : 0,
      }))
      .sort((a, b) => b.averageScore - a.averageScore);

    const subtopicPerformance = Array.from(subtopicBuckets.values())
      .map((item) => ({
        subtopic: item.subtopic,
        category: item.category,
        questionsAnswered: item.scores.length,
        averageScore: Math.round(item.scores.reduce((a, b) => a + b, 0) / item.scores.length),
      }))
      .sort((a, b) => b.averageScore - a.averageScore);

    // Build honest data-driven Strengths & Areas to Improve
    const strengths = [];
    for (const cp of categoryPerformance) {
      if (cp.questionsAnswered > 0 && cp.averageScore >= 70) {
        strengths.push(`Strong performance in ${cp.category} (${cp.averageScore}% avg across ${cp.questionsAnswered} question(s)).`);
      }
    }
    const topStrengthMessages = Array.from(strengthFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([msg]) => msg);
    for (const m of topStrengthMessages) {
      if (strengths.length < 4 && !strengths.includes(m)) strengths.push(m);
    }

    const areasToImprove = [];
    const weakestCategories = [...categoryPerformance]
      .filter((c) => c.questionsAnswered > 0 && c.averageScore < 75)
      .sort((a, b) => a.averageScore - b.averageScore);
    for (const wc of weakestCategories.slice(0, 2)) {
      areasToImprove.push(
        `Practice ${wc.category} further (current average ${wc.averageScore}% across ${wc.questionsAnswered} question(s)).`
      );
    }
    const topMissingConcepts = Array.from(missingFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([concept]) => concept);
    if (topMissingConcepts.length) {
      areasToImprove.push(`Review frequently missed concepts: ${topMissingConcepts.join(', ')}.`);
    }

    // Overall progress reflects breadth across tracks + score mastery
    const trackBreadth = Math.min(1, categoriesPractised / CAREER_TRACKS.length);
    const overallProgress =
      questionsAnswered === 0
        ? 0
        : Math.min(100, Math.round(averageScore * 0.65 + trackBreadth * 35));

    // Continue practice shortcuts: in-progress sessions first, plus recommended tracks
    const inProgress = sessions
      .filter((s) => s.status === 'in_progress')
      .slice(0, 3)
      .map((s) => ({
        type: 'resume',
        sessionId: s._id,
        category: s.selectedCategory,
        subtitle: `Next: Question ${Math.min(s.totalQuestions, s.questionsAnswered + 1)} of ${s.totalQuestions}`,
        progress: Math.round((s.questionsAnswered / s.totalQuestions) * 100),
      }));

    const unpracticedTracks = CAREER_TRACKS.filter((t) => !practicedCategoriesSet.has(t));
    const recommendedCategories = [
      ...weakestCategories.map((w) => ({
        category: w.category,
        reason: `Improve current ${w.averageScore}% average`,
      })),
      ...unpracticedTracks.map((t) => ({
        category: t,
        reason:
          t === req.user.targetCareerTrack
            ? 'Matches your Target Career Track'
            : 'Explore a new domain',
      })),
    ].slice(0, 3);

    res.json({
      success: true,
      summary: {
        totalInterviews,
        completedInterviews,
        averageScore,
        categoriesPractised,
        totalCategoriesAvailable: CAREER_TRACKS.length,
        questionsAnswered,
        overallProgress,
      },
      breakdown: {
        totalQuestions: questionsAnswered,
        correct: correctCount,
        partiallyCorrect: partialCount,
        incorrect: incorrectCount,
      },
      categoryPerformance,
      subtopicPerformance,
      strengths,
      areasToImprove,
      continuePractice: inProgress,
      recommendedCategories,
      recentSessions: sessions.slice(0, 5).map((s) => ({
        id: s._id,
        selectedCategory: s.selectedCategory,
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
  getPerformance,
};
