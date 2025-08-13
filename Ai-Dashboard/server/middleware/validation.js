const Joi = require('joi');

// Insight validation schema
const insightSchema = Joi.object({
  summary: Joi.string().required().min(10).max(2000),
  keyPoints: Joi.array().items(Joi.string().max(200)).max(10),
  sentiment: Joi.string().valid('positive', 'negative', 'neutral', 'mixed'),
  confidence: Joi.number().min(0).max(1),
  sources: Joi.object({
    news: Joi.array().items(Joi.object({
      title: Joi.string().required(),
      url: Joi.string().uri().required(),
      source: Joi.string().required(),
      publishedAt: Joi.date()
    })),
    twitter: Joi.array().items(Joi.object({
      text: Joi.string().required(),
      author: Joi.string().required(),
      url: Joi.string().uri(),
      retweets: Joi.number().min(0),
      likes: Joi.number().min(0)
    })),
    weather: Joi.object({
      location: Joi.string().required(),
      temperature: Joi.number(),
      condition: Joi.string(),
      humidity: Joi.number().min(0).max(100)
    })
  }),
  categories: Joi.array().items(
    Joi.string().valid('technology', 'business', 'politics', 'health', 'entertainment', 'sports', 'weather', 'trends')
  ).min(1),
  tags: Joi.array().items(Joi.string().max(50)),
  status: Joi.string().valid('draft', 'published', 'archived')
});

// User validation schema
const userSchema = Joi.object({
  email: Joi.string().email().required(),
  username: Joi.string().alphanum().min(3).max(30).required(),
  password: Joi.string().min(6).required(),
  firstName: Joi.string().max(50),
  lastName: Joi.string().max(50),
  preferences: Joi.object({
    categories: Joi.array().items(
      Joi.string().valid('technology', 'business', 'politics', 'health', 'entertainment', 'sports', 'weather', 'trends')
    ),
    notificationSettings: Joi.object({
      email: Joi.object({
        enabled: Joi.boolean(),
        frequency: Joi.string().valid('daily', 'weekly', 'monthly')
      }),
      slack: Joi.object({
        enabled: Joi.boolean(),
        webhook: Joi.string().uri()
      }),
      push: Joi.object({
        enabled: Joi.boolean()
      })
    }),
    dashboardLayout: Joi.object({
      theme: Joi.string().valid('light', 'dark', 'auto'),
      layout: Joi.string().valid('grid', 'list', 'compact'),
      widgets: Joi.array().items(Joi.string())
    }),
    timezone: Joi.string()
  })
});

// User update validation schema (without password)
const userUpdateSchema = Joi.object({
  email: Joi.string().email(),
  username: Joi.string().alphanum().min(3).max(30),
  firstName: Joi.string().max(50),
  lastName: Joi.string().max(50),
  preferences: Joi.object({
    categories: Joi.array().items(
      Joi.string().valid('technology', 'business', 'politics', 'health', 'entertainment', 'sports', 'weather', 'trends')
    ),
    notificationSettings: Joi.object({
      email: Joi.object({
        enabled: Joi.boolean(),
        frequency: Joi.string().valid('daily', 'weekly', 'monthly')
      }),
      slack: Joi.object({
        enabled: Joi.boolean(),
        webhook: Joi.string().uri()
      }),
      push: Joi.object({
        enabled: Joi.boolean()
      })
    }),
    dashboardLayout: Joi.object({
      theme: Joi.string().valid('light', 'dark', 'auto'),
      layout: Joi.string().valid('grid', 'list', 'compact'),
      widgets: Joi.array().items(Joi.string())
    }),
    timezone: Joi.string()
  })
});

// Login validation schema
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// Password change validation schema
const passwordChangeSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required()
});

// Validation middleware functions
const validateInsight = (req, res, next) => {
  const { error } = insightSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  next();
};

const validateUser = (req, res, next) => {
  const { error } = userSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  next();
};

const validateUserUpdate = (req, res, next) => {
  const { error } = userUpdateSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  next();
};

const validateLogin = (req, res, next) => {
  const { error } = loginSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  next();
};

const validatePasswordChange = (req, res, next) => {
  const { error } = passwordChangeSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  next();
};

module.exports = {
  validateInsight,
  validateUser,
  validateUserUpdate,
  validateLogin,
  validatePasswordChange
};
