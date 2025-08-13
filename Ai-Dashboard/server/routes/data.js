const express = require('express');
const router = express.Router();
const dataAggregator = require('../services/dataAggregator');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// GET /api/data/aggregate - Manually trigger data aggregation (Admin only)
router.get('/aggregate', authenticateToken, requireAdmin, async (req, res) => {
  try {
    console.log('🔄 Manual data aggregation triggered by admin');
    
    const result = await dataAggregator.aggregateDailyData();
    
    res.json({
      success: true,
      data: result.data,
      message: 'Data aggregation completed successfully'
    });
    
  } catch (error) {
    console.error('❌ Manual data aggregation failed:', error);
    res.status(500).json({
      success: false,
      error: 'Data aggregation failed',
      message: error.message
    });
  }
});

// GET /api/data/quality - Get data quality metrics
router.get('/quality', async (req, res) => {
  try {
    // Get sample data for quality assessment
    const sampleData = await dataAggregator.aggregateDailyData();
    
    if (!sampleData.success) {
      throw new Error('Failed to fetch sample data for quality assessment');
    }
    
    const qualityMetrics = await dataAggregator.getDataQualityMetrics(sampleData.data);
    
    res.json({
      success: true,
      data: {
        metrics: qualityMetrics,
        sampleData: {
          newsCount: sampleData.data.news.length,
          twitterCount: sampleData.data.twitter.length,
          weatherAvailable: !!sampleData.data.weather,
          timestamp: sampleData.data.timestamp
        }
      }
    });
    
  } catch (error) {
    console.error('❌ Failed to get data quality metrics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get data quality metrics',
      message: error.message
    });
  }
});

// GET /api/data/sources - Get available data sources status
router.get('/sources', async (req, res) => {
  try {
    const sources = {
      news: {
        configured: !!process.env.NEWS_API_KEY,
        status: 'unknown',
        lastCheck: null
      },
      twitter: {
        configured: !!process.env.TWITTER_BEARER_TOKEN,
        status: 'unknown',
        lastCheck: null
      },
      weather: {
        configured: !!process.env.WEATHER_API_KEY,
        status: 'unknown',
        lastCheck: null
      }
    };
    
    // Test each source if configured
    if (sources.news.configured) {
      try {
        await dataAggregator.fetchNewsData();
        sources.news.status = 'healthy';
        sources.news.lastCheck = new Date().toISOString();
      } catch (error) {
        sources.news.status = 'error';
        sources.news.lastCheck = new Date().toISOString();
        sources.news.error = error.message;
      }
    }
    
    if (sources.twitter.configured) {
      try {
        await dataAggregator.fetchTwitterTrends();
        sources.twitter.status = 'healthy';
        sources.twitter.lastCheck = new Date().toISOString();
      } catch (error) {
        sources.twitter.status = 'error';
        sources.twitter.lastCheck = new Date().toISOString();
        sources.twitter.error = error.message;
      }
    }
    
    if (sources.weather.configured) {
      try {
        await dataAggregator.fetchWeatherData();
        sources.weather.status = 'healthy';
        sources.weather.lastCheck = new Date().toISOString();
      } catch (error) {
        sources.weather.status = 'error';
        sources.weather.lastCheck = new Date().toISOString();
        sources.weather.error = error.message;
      }
    }
    
    res.json({
      success: true,
      data: sources
    });
    
  } catch (error) {
    console.error('❌ Failed to get data sources status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get data sources status',
      message: error.message
    });
  }
});

// GET /api/data/test - Test individual data sources (Admin only)
router.get('/test/:source', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { source } = req.params;
    let result;
    
    switch (source) {
      case 'news':
        result = await dataAggregator.fetchNewsData();
        break;
      case 'twitter':
        result = await dataAggregator.fetchTwitterTrends();
        break;
      case 'weather':
        result = await dataAggregator.fetchWeatherData();
        break;
      default:
        return res.status(400).json({
          success: false,
          error: 'Invalid data source',
          message: 'Supported sources: news, twitter, weather'
        });
    }
    
    res.json({
      success: true,
      data: result,
      source,
      message: `${source} data fetched successfully`
    });
    
  } catch (error) {
    console.error(`❌ Failed to test ${req.params.source} source:`, error);
    res.status(500).json({
      success: false,
      error: `Failed to test ${req.params.source} source`,
      message: error.message
    });
  }
});

// POST /api/data/refresh - Force refresh all data sources (Admin only)
router.post('/refresh', authenticateToken, requireAdmin, async (req, res) => {
  try {
    console.log('🔄 Force refresh of all data sources triggered by admin');
    
    const result = await dataAggregator.aggregateDailyData();
    
    res.json({
      success: true,
      data: result.data,
      message: 'Data refresh completed successfully',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Force data refresh failed:', error);
    res.status(500).json({
      success: false,
      error: 'Data refresh failed',
      message: error.message
    });
  }
});

// GET /api/data/statistics - Get data aggregation statistics
router.get('/statistics', async (req, res) => {
  try {
    const stats = {
      totalSources: 3,
      configuredSources: 0,
      lastAggregation: null,
      averageProcessingTime: 0,
      successRate: 0,
      errors: []
    };
    
    // Count configured sources
    if (process.env.NEWS_API_KEY) stats.configuredSources++;
    if (process.env.TWITTER_BEARER_TOKEN) stats.configuredSources++;
    if (process.env.WEATHER_API_KEY) stats.configuredSources++;
    
    // Get recent aggregation attempts (this would typically come from a log or database)
    // For now, we'll provide placeholder data
    stats.lastAggregation = new Date().toISOString();
    stats.averageProcessingTime = 2500; // milliseconds
    stats.successRate = 0.95; // 95%
    
    res.json({
      success: true,
      data: stats
    });
    
  } catch (error) {
    console.error('❌ Failed to get data statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get data statistics',
      message: error.message
    });
  }
});

module.exports = router;
