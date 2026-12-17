const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const env = require('../config/env');
const connectDB = require('../config/db');
const { app } = require('../server');
const { User } = require('../models/User');
const Session = require('../models/Session');
const Feedback = require('../models/Feedback');
const Resume = require('../models/Resume');
const ContactMessage = require('../models/ContactMessage');

let server;
let baseUrl;
let token;
let userId;
let sessionId;
let firstQuestionId;
let firstFeedbackId;
const testEmail = `test_${Date.now()}@interviewai.test`;

function buildMinimalPdfBuffer(text) {
  const escaped = text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const stream = `BT\n/F1 12 Tf\n72 720 Td\n(${escaped}) Tj\nET\n`;
  const objs = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];
  const chunks = [Buffer.from('%PDF-1.4\n', 'latin1')];
  const offsets = [0];
  let len = chunks[0].length;
  for (const o of objs) {
    offsets.push(len);
    const b = Buffer.from(o, 'latin1');
    chunks.push(b);
    len += b.length;
  }
  const xrefPos = len;
  chunks.push(Buffer.from(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`, 'latin1'));
  for (let i = 1; i < offsets.length; i += 1) {
    chunks.push(Buffer.from(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`, 'latin1'));
  }
  chunks.push(
    Buffer.from(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`, 'latin1')
  );
  return Buffer.concat(chunks);
}

describe('InterviewAI End-to-End API Integration Tests', () => {
  before(async () => {
    await connectDB();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    if (userId) {
      await Promise.all([
        Feedback.deleteMany({ userId }),
        Session.deleteMany({ userId }),
        Resume.deleteMany({ userId }),
        User.deleteOne({ _id: userId }),
      ]);
    }
    await ContactMessage.deleteMany({ email: testEmail });
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect();
  });

  it('rejects unauthenticated access to protected endpoints', async () => {
    const res = await fetch(`${baseUrl}/performance`);
    assert.equal(res.status, 401);
  });

  it('registers a new candidate and blocks duplicate email', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Integration Test Student',
        email: testEmail,
        rollNumber: 'PIET24TEST',
        collegeName: 'Poornima Institute of Engineering & Technology',
        phoneNumber: '+91 9876543210',
        targetCareerTrack: 'Frontend Developer',
        password: 'Password@123',
        confirmPassword: 'Password@123',
      }),
    });
    const data = await res.json();
    assert.equal(res.status, 201);
    assert.equal(data.success, true);
    assert.ok(data.token);
    assert.equal(data.user.email, testEmail);
    assert.equal(data.user.password, undefined);
    token = data.token;
    userId = data.user.id;

    // Duplicate registration rejected with 409
    const dup = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate',
        email: testEmail,
        password: 'Password@123',
        confirmPassword: 'Password@123',
      }),
    });
    assert.equal(dup.status, 409);
  });

  it('logs in with bcrypt-verified password and returns OAuth config state honestly', async () => {
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'Password@123' }),
    });
    const loginData = await loginRes.json();
    assert.equal(loginRes.status, 200);
    assert.ok(loginData.token);

    const badRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'WrongPassword!' }),
    });
    assert.equal(badRes.status, 401);

    const googleRes = await fetch(`${baseUrl}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    if (!env.oauth.googleClientId) {
      assert.equal(googleRes.status, 501);
    }
  });

  it('returns seeded categories and starts a mock interview session', async () => {
    const catRes = await fetch(`${baseUrl}/interview/categories`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const catData = await catRes.json();
    assert.equal(catRes.status, 200);
    assert.equal(catData.categories.length, 6);
    assert.ok(catData.categories.every((c) => c.questionCount >= 10));

    const startRes = await fetch(`${baseUrl}/interview/start-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ category: 'Frontend Developer', questionCount: 5 }),
    });
    const startData = await startRes.json();
    assert.equal(startRes.status, 201);
    assert.equal(startData.questions.length, 5);
    sessionId = startData.session.id;
    firstQuestionId = startData.questions[0].id;
  });

  it('submits answer for NLP evaluation, persists Feedback, and updates Performance & History', async () => {
    const subRes = await fetch(`${baseUrl}/interview/submit-answer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        sessionId,
        questionId: firstQuestionId,
        answer:
          'In JavaScript, var is function scoped and hoisted with undefined allowing redeclaration and reassignment. let and const are block scoped, live in the temporal dead zone before declaration, and cannot be redeclared. For example, const prevents reassignment of the binding while let allows reassignment.',
      }),
    });
    const subData = await subRes.json();
    assert.equal(subRes.status, 200);
    assert.ok(subData.feedback.score >= 70);
    assert.ok(Array.isArray(subData.feedback.correctConcepts));
    assert.ok(subData.feedback.correctConcepts.length >= 3);
    firstFeedbackId = subData.feedback.id;

    const fbRes = await fetch(`${baseUrl}/feedback/${firstFeedbackId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const fbData = await fbRes.json();
    assert.equal(fbRes.status, 200);
    assert.equal(fbData.feedback.id, firstFeedbackId);

    const perfRes = await fetch(`${baseUrl}/performance`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const perfData = await perfRes.json();
    assert.equal(perfRes.status, 200);
    assert.equal(perfData.summary.totalInterviews, 1);
    assert.equal(perfData.summary.questionsAnswered, 1);
    assert.equal(perfData.summary.averageScore, subData.feedback.score);

    const histRes = await fetch(`${baseUrl}/interview/history?category=Frontend+Developer`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const histData = await histRes.json();
    assert.equal(histRes.status, 200);
    assert.equal(histData.sessions.length, 1);
  });

  it('uploads PDF resume, validates invalid file, and stores analysis in MongoDB', async () => {
    // Reject non-PDF
    const badForm = new FormData();
    badForm.append('resume', new Blob(['plain text'], { type: 'text/plain' }), 'bad.txt');
    const badRes = await fetch(`${baseUrl}/resume/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: badForm,
    });
    assert.equal(badRes.status, 400);

    // Valid PDF upload (requires Python AI service running on port 8001)
    const pdfBuf = buildMinimalPdfBuffer(
      'Candidate Resume Skills: Python, JavaScript, React, SQL, Machine Learning, Git'
    );
    const form = new FormData();
    form.append('resume', new Blob([pdfBuf], { type: 'application/pdf' }), 'candidate_resume.pdf');
    form.append('targetRole', 'Full Stack Developer');

    const upRes = await fetch(`${baseUrl}/resume/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const upData = await upRes.json();
    assert.equal(upRes.status, 201);
    assert.ok(upData.result.extractedSkills.includes('React'));
    assert.ok(upData.result.missingSkills.includes('Docker'));

    const resGet = await fetch(`${baseUrl}/resume/result`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const resData = await resGet.json();
    assert.equal(resGet.status, 200);
    assert.equal(resData.latestResult.fileName, 'candidate_resume.pdf');
  });

  it('updates profile and saves contact message to MongoDB', async () => {
    const profRes = await fetch(`${baseUrl}/profile/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        location: 'Jaipur, Rajasthan',
        technicalInterests: ['Web Development', 'Machine Learning'],
        preferences: { timerSeconds: 180, questionsPerSession: 5 },
      }),
    });
    const profData = await profRes.json();
    assert.equal(profRes.status, 200);
    assert.equal(profData.user.location, 'Jaipur, Rajasthan');
    assert.deepEqual(profData.user.technicalInterests, ['Web Development', 'Machine Learning']);

    const contactRes = await fetch(`${baseUrl}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Candidate',
        email: testEmail,
        subject: 'General Inquiry',
        message: 'Testing full-stack inquiry storage in MongoDB.',
      }),
    });
    const contactData = await contactRes.json();
    assert.equal(contactRes.status, 201);
    assert.ok(contactData.inquiry.id);
  });
});
