const Resume = require('../models/Resume');
const aiService = require('../services/aiService');
const AppError = require('../utils/AppError');

async function uploadAndAnalyzeResume(req, res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      throw new AppError('Please upload a PDF resume file.', 400);
    }

    const header = req.file.buffer.subarray(0, 5).toString('ascii');
    if (header !== '%PDF-') {
      throw new AppError('Invalid PDF file signature. Please upload a valid PDF document.', 400);
    }

    const targetRole =
      (req.body.targetRole && String(req.body.targetRole).trim()) ||
      req.user.targetCareerTrack ||
      'Full Stack Developer';

    const analysis = await aiService.analyzeResumePdf(
      req.file.buffer,
      req.file.originalname,
      targetRole
    );

    const saved = await Resume.create({
      userId: req.user._id,
      fileName: req.file.originalname || 'resume.pdf',
      extractedSkills: analysis.extractedSkills || [],
      missingSkills: analysis.missingSkills || [],
      recommendedSkills: analysis.recommendedSkills || [],
      experienceHighlights: analysis.experienceHighlights || [],
      projectHighlights: analysis.projectHighlights || [],
      targetRole: analysis.targetRole || targetRole,
      resumeScore: analysis.resumeScore ?? 0,
      recommendations: analysis.recommendations || [],
      disclaimer:
        analysis.disclaimer ||
        'Approximate skill-match indicator based on PDF text extraction and role skills; not a prediction of recruitment outcome.',
    });

    res.status(201).json({
      success: true,
      message: 'Resume analyzed successfully.',
      result: {
        id: saved._id,
        fileName: saved.fileName,
        targetRole: saved.targetRole,
        resumeScore: saved.resumeScore,
        extractedSkills: saved.extractedSkills,
        missingSkills: saved.missingSkills,
        recommendedSkills: saved.recommendedSkills,
        experienceHighlights: saved.experienceHighlights,
        projectHighlights: saved.projectHighlights,
        recommendations: saved.recommendations,
        disclaimer: saved.disclaimer,
        createdAt: saved.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getResumeResults(req, res, next) {
  try {
    const history = await Resume.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const format = (doc) => ({
      id: doc._id,
      fileName: doc.fileName,
      targetRole: doc.targetRole,
      resumeScore: doc.resumeScore,
      extractedSkills: doc.extractedSkills || [],
      missingSkills: doc.missingSkills || [],
      recommendedSkills: doc.recommendedSkills || [],
      experienceHighlights: doc.experienceHighlights || [],
      projectHighlights: doc.projectHighlights || [],
      recommendations: doc.recommendations || [],
      disclaimer: doc.disclaimer,
      createdAt: doc.createdAt,
    });

    res.json({
      success: true,
      latestResult: history.length ? format(history[0]) : null,
      history: history.map(format),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  uploadAndAnalyzeResume,
  getResumeResults,
};
