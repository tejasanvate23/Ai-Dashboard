const express = require('express');
const router = express.Router();
const Insight = require('../models/Insight');
const { validateInsight } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

// GET /api/insights - Get all insights with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      sentiment,
      startDate,
      endDate,
      search,
      sortBy = 'date',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { status: 'published' };
    
    if (category) {
      filter.categories = { $in: Array.isArray(category) ? category : [category] };
    }
    
    if (sentiment) {
      filter.sentiment = sentiment;
    }
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    
    if (search) {
      filter.$or = [
        { summary: { $regex: search, $options: 'i' } },
        { keyPoints: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [insights, total] = await Promise.all([
      Insight.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('categories', 'name')
        .lean(),
      Insight.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: insights,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        itemsPerPage: parseInt(limit),
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Error fetching insights:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch insights',
      message: error.message
    });
  }
});

// GET /api/insights/latest - Get latest insights
router.get('/latest', async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    const insights = await Insight.find({ status: 'published' })
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .populate('categories', 'name')
      .lean();

    res.json({
      success: true,
      data: insights
    });

  } catch (error) {
    console.error('Error fetching latest insights:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch latest insights',
      message: error.message
    });
  }
});

// GET /api/insights/today - Get today's insights
router.get('/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const insights = await Insight.find({
      date: { $gte: today, $lt: tomorrow },
      status: 'published'
    })
    .sort({ date: -1 })
    .populate('categories', 'name')
    .lean();

    res.json({
      success: true,
      data: insights,
      date: today.toISOString()
    });

  } catch (error) {
    console.error('Error fetching today\'s insights:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch today\'s insights',
      message: error.message
    });
  }
});

// GET /api/insights/:id - Get insight by ID
router.get('/:id', async (req, res) => {
  try {
    const insight = await Insight.findById(req.params.id)
      .populate('categories', 'name')
      .lean();

    if (!insight) {
      return res.status(404).json({
        success: false,
        error: 'Insight not found'
      });
    }

    // Get related insights
    const relatedInsights = await Insight.find({
      _id: { $ne: insight._id },
      categories: { $in: insight.categories },
      status: 'published'
    })
    .sort({ date: -1 })
    .limit(3)
    .lean();

    res.json({
      success: true,
      data: {
        ...insight,
        relatedInsights
      }
    });

  } catch (error) {
    console.error('Error fetching insight:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch insight',
      message: error.message
    });
  }
});

// POST /api/insights - Create new insight (Admin only)
router.post('/', authenticateToken, validateInsight, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin role required.'
      });
    }

    const insight = new Insight(req.body);
    await insight.save();

    res.status(201).json({
      success: true,
      data: insight,
      message: 'Insight created successfully'
    });

  } catch (error) {
    console.error('Error creating insight:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create insight',
      message: error.message
    });
  }
});

// PUT /api/insights/:id - Update insight (Admin only)
router.put('/:id', authenticateToken, validateInsight, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin role required.'
      });
    }

    const insight = await Insight.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!insight) {
      return res.status(404).json({
        success: false,
        error: 'Insight not found'
      });
    }

    res.json({
      success: true,
      data: insight,
      message: 'Insight updated successfully'
    });

  } catch (error) {
    console.error('Error updating insight:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update insight',
      message: error.message
    });
  }
});

// DELETE /api/insights/:id - Delete insight (Admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Admin role required.'
      });
    }

    const insight = await Insight.findByIdAndDelete(req.params.id);

    if (!insight) {
      return res.status(404).json({
        success: false,
        error: 'Insight not found'
      });
    }

    res.json({
      success: true,
      message: 'Insight deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting insight:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete insight',
      message: error.message
    });
  }
});

// GET /api/insights/stats/summary - Get insights statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const [
      totalInsights,
      todayInsights,
      categoryStats,
      sentimentStats
    ] = await Promise.all([
      Insight.countDocuments({ status: 'published' }),
      Insight.countDocuments({
        date: { $gte: new Date().setHours(0, 0, 0, 0) },
        status: 'published'
      }),
      Insight.aggregate([
        { $match: { status: 'published' } },
        { $unwind: '$categories' },
        { $group: { _id: '$categories', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Insight.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: '$sentiment', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalInsights,
        todayInsights,
        categoryStats,
        sentimentStats
      }
    });

  } catch (error) {
    console.error('Error fetching insights stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch insights statistics',
      message: error.message
    });
  }
});

module.exports = router;
