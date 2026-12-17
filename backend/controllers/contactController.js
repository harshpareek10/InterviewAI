const nodemailer = require('nodemailer');
const env = require('../config/env');
const ContactMessage = require('../models/ContactMessage');
const AppError = require('../utils/AppError');

function isSmtpConfigured() {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
}

async function getContactConfig(req, res) {
  const configuredDetails = {};
  if (env.support.email) configuredDetails.email = env.support.email;
  if (env.support.phone) configuredDetails.phone = env.support.phone;
  if (env.support.location) configuredDetails.location = env.support.location;

  res.json({
    success: true,
    configured: Object.keys(configuredDetails).length > 0,
    smtpConfigured: isSmtpConfigured(),
    support: configuredDetails,
  });
}

async function submitContactForm(req, res, next) {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      throw new AppError('Name, email, subject, and message are all required.', 400);
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanSubject = String(subject).trim();
    const cleanMessage = String(message).trim();

    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      throw new AppError('Please provide a valid email address.', 400);
    }
    if (cleanMessage.length < 10) {
      throw new AppError('Message must be at least 10 characters long.', 400);
    }

    let emailDispatched = false;
    if (isSmtpConfigured()) {
      try {
        const transporter = nodemailer.createTransport({
          host: env.smtp.host,
          port: env.smtp.port,
          secure: env.smtp.port === 465,
          auth: {
            user: env.smtp.user,
            pass: env.smtp.pass,
          },
        });

        await transporter.sendMail({
          from: env.smtp.from || env.smtp.user,
          to: env.support.email || env.smtp.user,
          replyTo: cleanEmail,
          subject: `[InterviewAI Contact] ${cleanSubject}`,
          text: `From: ${cleanName} <${cleanEmail}>\n\n${cleanMessage}`,
        });
        emailDispatched = true;
      } catch (mailErr) {
        console.warn('[Contact SMTP Warning] Could not send email notification:', mailErr.message);
      }
    }

    const saved = await ContactMessage.create({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
      userId: req.user?._id || null,
      emailDispatched,
    });

    res.status(201).json({
      success: true,
      message: emailDispatched
        ? 'Your inquiry was saved and emailed to the support team.'
        : 'Your inquiry has been saved to the database. (SMTP email delivery is not configured in environment variables.)',
      inquiry: {
        id: saved._id,
        emailDispatched: saved.emailDispatched,
        createdAt: saved.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getContactConfig,
  submitContactForm,
};
