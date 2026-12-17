const env = require('../config/env');
const AppError = require('../utils/AppError');

const AI_TIMEOUT_MS = 12000;

function runNodeFallbackEvaluation({ questionText, candidateAnswer, sampleAnswer, evaluationKeywords = [] }) {
  const answer = String(candidateAnswer || '').trim();
  const lower = answer.toLowerCase();

  if (!answer) {
    return {
      score: 0,
      accuracy: 'Needs Improvement',
      conceptualAccuracy: 0,
      correctConcepts: [],
      missingConcepts: evaluationKeywords,
      weakAreas: ['No Answer Provided'],
      strengths: [],
      suggestions: ['Provide an explanation addressing the core concepts before time expires.'],
      remarks: 'No answer was submitted.',
      sampleAnswer: sampleAnswer || '',
      evaluationMeta: {
        method: 'node_fallback_keyword_matcher',
        disclaimer:
          'Approximate keyword-matching evaluation used because Python AI service was unreachable; start ai-service for full TF-IDF NLP scoring.',
        keywordCoverage: 0,
        semanticSimilarity: 0,
        completeness: 0,
      },
    };
  }

  const matched = [];
  const missing = [];
  for (const kw of evaluationKeywords) {
    const tokens = kw.toLowerCase().split(/\s+/).filter((t) => t.length >= 3);
    const hit =
      lower.includes(kw.toLowerCase()) ||
      (tokens.length > 0 && tokens.filter((t) => lower.includes(t)).length >= Math.ceil(tokens.length * 0.6));
    if (hit) matched.push(kw);
    else missing.push(kw);
  }

  const coverage = evaluationKeywords.length ? (matched.length / evaluationKeywords.length) * 100 : 50;
  const wordCount = answer.split(/\s+/).filter(Boolean).length;
  const completeness = Math.min(100, (wordCount / 35) * 100);
  const score = Math.round(Math.min(95, coverage * 0.72 + completeness * 0.28));

  return {
    score,
    accuracy: score >= 85 ? 'Excellent' : score >= 70 ? 'Good' : score >= 45 ? 'Moderate' : 'Needs Improvement',
    conceptualAccuracy: Math.round(coverage),
    correctConcepts: matched,
    missingConcepts: missing,
    weakAreas: missing.slice(0, 3),
    strengths: matched.length ? [`Covered concepts: ${matched.slice(0, 3).join(', ')}.`] : ['Attempted response.'],
    suggestions: missing.length
      ? missing.slice(0, 3).map((m) => `Include details about ${m}.`)
      : ['Provide concrete examples to strengthen your response.'],
    remarks:
      'Evaluated with local keyword-matching fallback. Start the Python AI service for full TF-IDF NLP analysis.',
    sampleAnswer: sampleAnswer || '',
    evaluationMeta: {
      method: 'node_fallback_keyword_matcher',
      disclaimer:
        'Approximate keyword-matching evaluation; Python NLP service was unavailable during this request.',
      keywordCoverage: Number(coverage.toFixed(1)),
      semanticSimilarity: 0,
      completeness: Number(completeness.toFixed(1)),
    },
  };
}

async function evaluateAnswer(payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const response = await fetch(`${env.aiServiceUrl}/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await response.json();
    if (!response.ok || !data?.success || !data?.evaluation) {
      throw new AppError(data?.detail || 'AI evaluation service failed.', response.status || 502);
    }
    return data.evaluation;
  } catch (err) {
    if (err instanceof AppError) throw err;
    console.warn('[AI Service Warning] Falling back to Node keyword matcher:', err.message);
    return runNodeFallbackEvaluation(payload);
  } finally {
    clearTimeout(timeout);
  }
}

async function analyzeResumePdf(fileBuffer, originalName, targetRole) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const form = new FormData();
    const blob = new Blob([fileBuffer], { type: 'application/pdf' });
    form.append('file', blob, originalName || 'resume.pdf');
    form.append('targetRole', targetRole || 'Full Stack Developer');

    const response = await fetch(`${env.aiServiceUrl}/analyze-resume`, {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });

    const data = await response.json();
    if (!response.ok || !data?.success || !data?.analysis) {
      throw new AppError(
        data?.detail || 'Resume analysis failed. Please upload a readable text-based PDF.',
        response.status || 422
      );
    }
    return data.analysis;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(
      'Python AI resume analysis service is currently unavailable. Ensure ai-service is running on port 8001.',
      503
    );
  } finally {
    clearTimeout(timeout);
  }
}

async function checkAiHealth() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const response = await fetch(`${env.aiServiceUrl}/health`, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) return { reachable: false };
    const data = await response.json();
    return { reachable: true, ...data };
  } catch (_) {
    return { reachable: false };
  }
}

module.exports = {
  evaluateAnswer,
  analyzeResumePdf,
  checkAiHealth,
};
