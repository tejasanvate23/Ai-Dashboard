const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  firstName: {
    type: String,
    trim: true,
    maxlength: 50
  },
  lastName: {
    type: String,
    trim: true,
    maxlength: 50
  },
  avatar: {
    type: String,
    default: null
  },
  preferences: {
    categories: [{
      type: String,
      enum: ['technology', 'business', 'politics', 'health', 'entertainment', 'sports', 'weather', 'trends']
    }],
    notificationSettings: {
      email: {
        enabled: { type: Boolean, default: true },
        frequency: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'daily' }
      },
      slack: {
        enabled: { type: Boolean, default: false },
        webhook: String
      },
      push: {
        enabled: { type: Boolean, default: true }
      }
    },
    dashboardLayout: {
      theme: { type: String, enum: ['light', 'dark', 'auto'], default: 'auto' },
      layout: { type: String, enum: ['grid', 'list', 'compact'], default: 'grid' },
      widgets: [String]
    },
    timezone: {
      type: String,
      default: 'UTC'
    }
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'moderator'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: null
  },
  loginHistory: [{
    timestamp: { type: Date, default: Date.now },
    ip: String,
    userAgent: String
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ 'preferences.categories': 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  if (this.firstName && this.lastName) {
    return `${this.firstName} ${this.lastName}`;
  }
  return this.username;
});

// Virtual for display name
userSchema.virtual('displayName').get(function() {
  return this.fullName || this.username;
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to update last login
userSchema.methods.updateLastLogin = function(ip, userAgent) {
  this.lastLogin = new Date();
  this.loginHistory.push({ ip, userAgent });
  
  // Keep only last 10 login records
  if (this.loginHistory.length > 10) {
    this.loginHistory = this.loginHistory.slice(-10);
  }
  
  return this.save();
};

// Method to get user preferences
userSchema.methods.getPreferences = function() {
  return {
    categories: this.preferences.categories,
    notificationSettings: this.preferences.notificationSettings,
    dashboardLayout: this.preferences.dashboardLayout,
    timezone: this.preferences.timezone
  };
};

// Method to update preferences
userSchema.methods.updatePreferences = function(newPreferences) {
  this.preferences = { ...this.preferences, ...newPreferences };
  return this.save();
};

// Static method to find users by category preference
userSchema.statics.findByCategoryPreference = function(category) {
  return this.find({
    'preferences.categories': category,
    isActive: true
  });
};

// Static method to find users for notifications
userSchema.statics.findUsersForNotification = function(frequency) {
  return this.find({
    'preferences.notificationSettings.email.enabled': true,
    'preferences.notificationSettings.email.frequency': frequency,
    isActive: true
  });
};

module.exports = mongoose.model('User', userSchema);
