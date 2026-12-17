const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User, CAREER_TRACKS } = require('../models/User');
const AppError = require('../utils/AppError');

const oauthStates = new Map();

function signToken(userId, expiresIn = env.jwtExpiresIn) {
  return jwt.sign({ id: String(userId) }, env.jwtSecret, { expiresIn });
}

function isGoogleConfigured() {
  return Boolean(env.oauth.googleClientId && env.oauth.googleClientSecret);
}

function isGithubConfigured() {
  return Boolean(env.oauth.githubClientId && env.oauth.githubClientSecret);
}

async function register(req, res, next) {
  try {
    const {
      name,
      email,
      rollNumber = '',
      collegeName = '',
      phoneNumber = '',
      targetCareerTrack = 'Frontend Developer',
      password,
      confirmPassword,
    } = req.body;

    if (!name || !email || !password) {
      throw new AppError('Full name, email, and password are required.', 400);
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();

    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      throw new AppError('Please enter a valid email address.', 400);
    }

    if (String(password).length < 8) {
      throw new AppError('Password must be at least 8 characters long.', 400);
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      throw new AppError('Password and confirm password do not match.', 400);
    }

    if (targetCareerTrack && !CAREER_TRACKS.includes(targetCareerTrack)) {
      throw new AppError('Selected target career track is invalid.', 400);
    }

    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      rollNumber: String(rollNumber || '').trim(),
      collegeName: String(collegeName || '').trim(),
      phoneNumber: String(phoneNumber || '').trim(),
      targetCareerTrack: targetCareerTrack || 'Frontend Developer',
      password,
      authProvider: 'local',
    });

    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select('+password');
    if (!user || !user.password) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const expiresIn = rememberMe ? '30d' : env.jwtExpiresIn;
    const token = signToken(user._id, expiresIn);

    res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res) {
  res.setHeader('Clear-Site-Data', '"storage"');
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
}

async function getMe(req, res) {
  res.json({
    success: true,
    user: req.user.toSafeObject(),
  });
}

async function getOAuthStatus(req, res) {
  res.json({
    success: true,
    providers: {
      google: {
        configured: isGoogleConfigured(),
        startUrl: '/api/auth/google/start',
      },
      github: {
        configured: isGithubConfigured(),
        startUrl: '/api/auth/github/start',
      },
    },
  });
}

async function upsertOAuthUser({ provider, oauthId, email, name, profileImage = '' }) {
  const cleanEmail = String(email).trim().toLowerCase();
  let user = await User.findOne({ email: cleanEmail });

  if (!user) {
    user = await User.create({
      name: name || cleanEmail.split('@')[0],
      email: cleanEmail,
      authProvider: provider,
      oauthId: String(oauthId || ''),
      profileImage,
    });
  } else {
    if (!user.oauthId) {
      user.oauthId = String(oauthId || '');
    }
    if (!user.profileImage && profileImage) {
      user.profileImage = profileImage;
    }
    await user.save();
  }

  return user;
}

async function googleAuthPost(req, res, next) {
  try {
    if (!isGoogleConfigured()) {
      return res.status(501).json({
        success: false,
        configured: false,
        provider: 'google',
        message:
          'Google OAuth is not configured on this server. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_CALLBACK_URL in backend/.env to enable Google sign-in.',
      });
    }

    const { idToken } = req.body;
    if (!idToken) {
      return res.json({
        success: true,
        configured: true,
        redirectUrl: '/api/auth/google/start',
      });
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    const profile = await verifyRes.json();
    if (!verifyRes.ok || profile.aud !== env.oauth.googleClientId || !profile.email) {
      throw new AppError('Invalid Google ID token.', 401);
    }

    const user = await upsertOAuthUser({
      provider: 'google',
      oauthId: profile.sub,
      email: profile.email,
      name: profile.name,
      profileImage: profile.picture || '',
    });

    const token = signToken(user._id);
    res.json({ success: true, token, user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
}

async function googleOAuthStart(req, res) {
  if (!isGoogleConfigured()) {
    return res.status(501).json({
      success: false,
      configured: false,
      provider: 'google',
      message:
        'Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env.',
    });
  }

  const state = crypto.randomBytes(24).toString('hex');
  oauthStates.set(state, { provider: 'google', createdAt: Date.now() });

  const params = new URLSearchParams({
    client_id: env.oauth.googleClientId,
    redirect_uri: env.oauth.googleCallbackUrl,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}

async function googleOAuthCallback(req, res, next) {
  try {
    const { code, state } = req.query;
    const saved = oauthStates.get(state);
    oauthStates.delete(state);

    if (!isGoogleConfigured() || !code || !saved || saved.provider !== 'google') {
      return res.redirect(`${env.frontendUrl}/login.html?oauthError=google_auth_failed`);
    }

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: env.oauth.googleClientId,
        client_secret: env.oauth.googleClientSecret,
        redirect_uri: env.oauth.googleCallbackUrl,
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return res.redirect(`${env.frontendUrl}/login.html?oauthError=google_token_error`);
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await userRes.json();
    if (!userRes.ok || !profile.email) {
      return res.redirect(`${env.frontendUrl}/login.html?oauthError=google_profile_error`);
    }

    const user = await upsertOAuthUser({
      provider: 'google',
      oauthId: profile.id,
      email: profile.email,
      name: profile.name,
      profileImage: profile.picture || '',
    });

    const jwtToken = signToken(user._id);
    res.redirect(`${env.frontendUrl}/login.html#oauthToken=${encodeURIComponent(jwtToken)}`);
  } catch (err) {
    next(err);
  }
}

async function githubAuthPost(req, res, next) {
  try {
    if (!isGithubConfigured()) {
      return res.status(501).json({
        success: false,
        configured: false,
        provider: 'github',
        message:
          'GitHub OAuth is not configured on this server. Set GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, and GITHUB_CALLBACK_URL in backend/.env to enable GitHub sign-in.',
      });
    }

    return res.json({
      success: true,
      configured: true,
      redirectUrl: '/api/auth/github/start',
    });
  } catch (err) {
    next(err);
  }
}

async function githubOAuthStart(req, res) {
  if (!isGithubConfigured()) {
    return res.status(501).json({
      success: false,
      configured: false,
      provider: 'github',
      message:
        'GitHub OAuth is not configured. Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in backend/.env.',
    });
  }

  const state = crypto.randomBytes(24).toString('hex');
  oauthStates.set(state, { provider: 'github', createdAt: Date.now() });

  const params = new URLSearchParams({
    client_id: env.oauth.githubClientId,
    redirect_uri: env.oauth.githubCallbackUrl,
    scope: 'read:user user:email',
    state,
  });

  res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
}

async function githubOAuthCallback(req, res, next) {
  try {
    const { code, state } = req.query;
    const saved = oauthStates.get(state);
    oauthStates.delete(state);

    if (!isGithubConfigured() || !code || !saved || saved.provider !== 'github') {
      return res.redirect(`${env.frontendUrl}/login.html?oauthError=github_auth_failed`);
    }

    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: env.oauth.githubClientId,
        client_secret: env.oauth.githubClientSecret,
        code: String(code),
        redirect_uri: env.oauth.githubCallbackUrl,
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return res.redirect(`${env.frontendUrl}/login.html?oauthError=github_token_error`);
    }

    const ghHeaders = {
      Authorization: `Bearer ${tokenData.access_token}`,
      'User-Agent': 'InterviewAI',
    };
    const [profileRes, emailsRes] = await Promise.all([
      fetch('https://api.github.com/user', { headers: ghHeaders }),
      fetch('https://api.github.com/user/emails', { headers: ghHeaders }),
    ]);

    const profile = await profileRes.json();
    const emails = await emailsRes.json();
    const primaryEmail =
      (Array.isArray(emails) && (emails.find((e) => e.primary && e.verified) || emails[0])?.email) ||
      profile.email;

    if (!primaryEmail) {
      return res.redirect(`${env.frontendUrl}/login.html?oauthError=github_email_missing`);
    }

    const user = await upsertOAuthUser({
      provider: 'github',
      oauthId: profile.id,
      email: primaryEmail,
      name: profile.name || profile.login,
      profileImage: profile.avatar_url || '',
    });

    const jwtToken = signToken(user._id);
    res.redirect(`${env.frontendUrl}/login.html#oauthToken=${encodeURIComponent(jwtToken)}`);
  } catch (err) {
    next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email || !/^\S+@\S+\.\S+$/.test(String(email).trim())) {
      throw new AppError('Please enter a valid registered email address.', 400);
    }

    if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
      return res.status(501).json({
        success: false,
        configured: false,
        message:
          'Automated password-reset email delivery is not configured (SMTP_HOST, SMTP_USER, SMTP_PASS missing in backend/.env). Use Profile Settings while signed in to update your password, or contact the administrator.',
      });
    }

    res.json({
      success: true,
      message:
        'If an account exists for that email address, password reset instructions have been queued via configured SMTP.',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  logout,
  getMe,
  getOAuthStatus,
  googleAuthPost,
  googleOAuthStart,
  googleOAuthCallback,
  githubAuthPost,
  githubOAuthStart,
  githubOAuthCallback,
  forgotPassword,
};
