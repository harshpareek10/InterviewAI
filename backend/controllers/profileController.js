const { User, CAREER_TRACKS } = require('../models/User');
const AppError = require('../utils/AppError');

async function updateProfile(req, res, next) {
  try {
    const {
      name,
      rollNumber,
      collegeName,
      phoneNumber,
      targetCareerTrack,
      technicalInterests,
      location,
      profileImage,
      preferences,
    } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      throw new AppError('User account not found.', 404);
    }

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (trimmed.length < 2) {
        throw new AppError('Full name must be at least 2 characters.', 400);
      }
      user.name = trimmed;
    }

    if (rollNumber !== undefined) user.rollNumber = String(rollNumber).trim();
    if (collegeName !== undefined) user.collegeName = String(collegeName).trim();
    if (phoneNumber !== undefined) user.phoneNumber = String(phoneNumber).trim();
    if (location !== undefined) user.location = String(location).trim();

    if (profileImage !== undefined) {
      const img = String(profileImage).trim();
      if (img && !/^https?:\/\/.+/i.test(img)) {
        throw new AppError('Profile image URL must start with http:// or https://.', 400);
      }
      user.profileImage = img;
    }

    if (targetCareerTrack !== undefined) {
      if (!CAREER_TRACKS.includes(targetCareerTrack)) {
        throw new AppError('Invalid target career track selected.', 400);
      }
      user.targetCareerTrack = targetCareerTrack;
    }

    if (technicalInterests !== undefined) {
      if (Array.isArray(technicalInterests)) {
        user.technicalInterests = technicalInterests
          .map((item) => String(item).trim())
          .filter(Boolean)
          .slice(0, 15);
      } else if (typeof technicalInterests === 'string') {
        user.technicalInterests = technicalInterests
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
          .slice(0, 15);
      }
    }

    if (preferences && typeof preferences === 'object') {
      user.preferences = {
        timerSeconds:
          preferences.timerSeconds !== undefined
            ? Math.min(600, Math.max(60, Number(preferences.timerSeconds) || 150))
            : user.preferences?.timerSeconds || 150,
        questionsPerSession:
          preferences.questionsPerSession !== undefined
            ? Math.min(15, Math.max(3, Number(preferences.questionsPerSession) || 10))
            : user.preferences?.questionsPerSession || 10,
        emailNotifications:
          preferences.emailNotifications !== undefined
            ? Boolean(preferences.emailNotifications)
            : user.preferences?.emailNotifications ?? true,
      };
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

async function updatePassword(req, res, next) {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!newPassword || String(newPassword).length < 8) {
      throw new AppError('New password must be at least 8 characters long.', 400);
    }
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      throw new AppError('New password and confirmation do not match.', 400);
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      throw new AppError('User account not found.', 404);
    }

    if (user.password) {
      if (!currentPassword) {
        throw new AppError('Current password is required.', 400);
      }
      const valid = await user.comparePassword(String(currentPassword));
      if (!valid) {
        throw new AppError('Current password is incorrect.', 401);
      }
    }

    user.password = String(newPassword);
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  updateProfile,
  updatePassword,
};
