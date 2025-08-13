const mongoose = require('mongoose');

const insightSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  summary: {
    type: String,
    required: true,
    maxlength: 2000
  },
  keyPoints: [{
    type: String,
    maxlength: 200
  }],
  sentiment: {
    type: String,
    enum: ['positive', 'negative', 'neutral', 'mixed'],
    default: 'neutral'
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.8
  },
  sources: {
    news: [{
      title: String,
      url: String,
      source: String,
      publishedAt: Date
    }],
    twitter: [{
      text: String,
      author: String,
      url: String,
      retweets: Number,
      likes: Number
    }],
    weather: {
      location: String,
      temperature: Number,
      condition: String,
      humidity: Number
    }
  },
  categories: [{
    type: String,
    enum: ['technology', 'business', 'politics', 'health', 'entertainment', 'sports', 'weather', 'trends']
  }],
  tags: [String],
  metadata: {
    processingTime: Number,
    tokensUsed: Number,
    model: String,
    version: String
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'published'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
insightSchema.index({ date: -1, categories: 1 });
insightSchema.index({ sentiment: 1, date: -1 });
insightSchema.index({ tags: 1, date: -1 });

// Virtual for formatted date
insightSchema.virtual('formattedDate').get(function() {
  return this.date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Virtual for short summary
insightSchema.virtual('shortSummary').get(function() {
  return this.summary.length > 150 ? this.summary.substring(0, 150) + '...' : this.summary;
});

// Pre-save middleware
insightSchema.pre('save', function(next) {
  // Auto-generate tags from categories if not provided
  if (!this.tags || this.tags.length === 0) {
    this.tags = this.categories || [];
  }
  
  // Auto-generate categories from sources if not provided
  if (!this.categories || this.categories.length === 0) {
    const sourceCategories = [];
    if (this.sources.news && this.sources.news.length > 0) sourceCategories.push('news');
    if (this.sources.twitter && this.sources.twitter.length > 0) sourceCategories.push('trends');
    if (this.sources.weather) sourceCategories.push('weather');
    this.categories = sourceCategories;
  }
  
  next();
});

// Static method to get insights by date range
insightSchema.statics.getInsightsByDateRange = function(startDate, endDate) {
  return this.find({
    date: {
      $gte: startDate,
      $lte: endDate
    },
    status: 'published'
  }).sort({ date: -1 });
};

// Static method to get insights by category
insightSchema.statics.getInsightsByCategory = function(category, limit = 10) {
  return this.find({
    categories: category,
    status: 'published'
  })
  .sort({ date: -1 })
  .limit(limit);
};

// Instance method to get related insights
insightSchema.methods.getRelatedInsights = function(limit = 5) {
  return this.constructor.find({
    _id: { $ne: this._id },
    categories: { $in: this.categories },
    status: 'published'
  })
  .sort({ date: -1 })
  .limit(limit);
};

module.exports = mongoose.model('Insight', insightSchema);
