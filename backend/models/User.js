const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const CAREER_TRACKS = [
  'Frontend Developer',
  'Backend Developer',
  'Python Developer',
  'Data Analyst',
  'Machine Learning',
  'Cybersecurity',
];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    rollNumber: {
      type: String,
      trim: true,
      maxlength: [40, 'Roll number cannot exceed 40 characters'],
      default: '',
    },
    collegeName: {
      type: String,
      trim: true,
      maxlength: [160, 'College name cannot exceed 160 characters'],
      default: '',
    },
    password: {
      type: String,
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    targetCareerTrack: {
      type: String,
      enum: CAREER_TRACKS,
      default: 'Frontend Developer',
    },
    phoneNumber: {
      type: String,
      trim: true,
      maxlength: [25, 'Phone number cannot exceed 25 characters'],
      default: '',
    },
    profileImage: {
      type: String,
      trim: true,
      default: '',
    },
    technicalInterests: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      default: '',
    },
    preferences: {
      timerSeconds: {
        type: Number,
        default: 150,
        min: 60,
        max: 600,
      },
      questionsPerSession: {
        type: Number,
        default: 10,
        min: 3,
        max: 15,
      },
      emailNotifications: {
        type: Boolean,
        default: true,
      },
    },
    authProvider: {
      type: String,
      enum: ['local', 'google', 'github'],
      default: 'local',
    },
    oauthId: {
      type: String,
      default: '',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password') || !this.password) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    rollNumber: this.rollNumber,
    collegeName: this.collegeName,
    targetCareerTrack: this.targetCareerTrack,
    phoneNumber: this.phoneNumber,
    profileImage: this.profileImage,
    technicalInterests: this.technicalInterests || [],
    location: this.location || '',
    preferences: this.preferences || {
      timerSeconds: 150,
      questionsPerSession: 10,
      emailNotifications: true,
    },
    authProvider: this.authProvider,
    createdAt: this.createdAt,
  };
};

module.exports = {
  User: mongoose.model('User', userSchema),
  CAREER_TRACKS,
};
