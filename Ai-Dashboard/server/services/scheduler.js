const cron = require('node-cron');
const dataAggregator = require('./dataAggregator');
const openaiService = require('./openai');
const Insight = require('../models/Insight');
const { sendNotification } = require('./notifications');

class SchedulerService {
  constructor() {
    this.isRunning = false;
    this.lastRun = null;
    this.nextRun = null;
    this.jobs = new Map();
  }

  scheduleDailyInsights() {
    try {
      // Schedule daily insights generation at 9:00 AM
      const dailyJob = cron.schedule('0 9 * * *', async () => {
        console.log('⏰ Daily insights generation triggered');
        await this.generateDailyInsights();
      }, {
        scheduled: true,
        timezone: 'America/New_York'
      });

      // Schedule hourly data refresh (optional)
      const hourlyJob = cron.schedule('0 * * * *', async () => {
        console.log('⏰ Hourly data refresh triggered');
        await this.refreshData();
      }, {
        scheduled: true,
        timezone: 'America/New_York'
      });

      // Store job references
      this.jobs.set('daily', dailyJob);
      this.jobs.set('hourly', hourlyJob);

      // Calculate next run times
      this.updateNextRunTimes();

      console.log('✅ Daily insights scheduler initialized');
      console.log(`📅 Next daily run: ${this.nextRun?.daily}`);
      console.log(`📅 Next hourly run: ${this.nextRun?.hourly}`);

      // Run immediately if it's the first time or if we missed today's run
      this.runIfNeeded();

    } catch (error) {
      console.error('❌ Failed to initialize scheduler:', error);
      throw error;
    }
  }

  async generateDailyInsights() {
    if (this.isRunning) {
      console.log('⚠️ Daily insights generation already in progress, skipping...');
      return;
    }

    try {
      this.isRunning = true;
      const startTime = Date.now();
      
      console.log('🚀 Starting daily insights generation pipeline...');
      
      // Step 1: Aggregate data from various sources
      console.log('📊 Step 1: Aggregating data from APIs...');
      const aggregationResult = await dataAggregator.aggregateDailyData();
      
      if (!aggregationResult.success) {
        throw new Error('Data aggregation failed');
      }
      
      const aggregatedData = aggregationResult.data;
      console.log(`✅ Data aggregation completed in ${aggregationResult.data.processingTime}ms`);
      
      // Step 2: Generate AI insights
      console.log('🤖 Step 2: Generating AI insights...');
      const aiResult = await openaiService.generateInsight(aggregatedData);
      
      if (!aiResult.success) {
        throw new Error('AI insight generation failed');
      }
      
      const insightData = aiResult.data;
      console.log(`✅ AI insight generated in ${aiResult.metadata.processingTime}ms`);
      
      // Step 3: Save insight to database
      console.log('💾 Step 3: Saving insight to database...');
      const insight = new Insight({
        ...insightData,
        date: new Date(),
        metadata: {
          ...aiResult.metadata,
          dataQuality: await dataAggregator.getDataQualityMetrics(aggregatedData)
        }
      });
      
      await insight.save();
      console.log(`✅ Insight saved with ID: ${insight._id}`);
      
      // Step 4: Send notifications
      console.log('🔔 Step 4: Sending notifications...');
      await this.sendInsightNotifications(insight);
      
      // Update last run time
      this.lastRun = new Date();
      this.updateNextRunTimes();
      
      const totalTime = Date.now() - startTime;
      console.log(`🎉 Daily insights generation completed successfully in ${totalTime}ms`);
      
      return {
        success: true,
        insightId: insight._id,
        processingTime: totalTime,
        dataQuality: insight.metadata.dataQuality
      };
      
    } catch (error) {
      console.error('❌ Daily insights generation failed:', error);
      
      // Send error notification
      await this.sendErrorNotification(error);
      
      throw error;
      
    } finally {
      this.isRunning = false;
    }
  }

  async refreshData() {
    try {
      console.log('🔄 Refreshing data...');
      
      // Check if we have recent insights (within last 4 hours)
      const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000);
      const recentInsight = await Insight.findOne({
        date: { $gte: fourHoursAgo },
        status: 'published'
      });
      
      if (recentInsight) {
        console.log('✅ Recent insight found, skipping refresh');
        return;
      }
      
      // Generate new insight if needed
      await this.generateDailyInsights();
      
    } catch (error) {
      console.error('❌ Data refresh failed:', error);
    }
  }

  async runIfNeeded() {
    try {
      // Check if we need to run today
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const nineAM = new Date(today.getTime() + 9 * 60 * 60 * 1000);
      
      // If it's past 9 AM and we haven't run today, run now
      if (now > nineAM && (!this.lastRun || this.lastRun < today)) {
        console.log('⏰ Running daily insights generation (missed today\'s scheduled run)');
        await this.generateDailyInsights();
      }
      
    } catch (error) {
      console.error('❌ Failed to run daily insights:', error);
    }
  }

  async sendInsightNotifications(insight) {
    try {
      const notificationData = {
        type: 'daily_insight',
        title: 'Your Daily Insights Are Ready! 🚀',
        message: `New insights generated for ${insight.formattedDate}`,
        data: {
          insightId: insight._id,
          summary: insight.shortSummary,
          categories: insight.categories,
          sentiment: insight.sentiment
        }
      };
      
      // Send email notifications
      await sendNotification('email', notificationData);
      
      // Send Slack notifications (if configured)
      await sendNotification('slack', notificationData);
      
      console.log('✅ Notifications sent successfully');
      
    } catch (error) {
      console.error('❌ Failed to send notifications:', error);
    }
  }

  async sendErrorNotification(error) {
    try {
      const errorData = {
        type: 'error',
        title: 'Daily Insights Generation Failed ❌',
        message: 'There was an error generating today\'s insights',
        data: {
          error: error.message,
          timestamp: new Date().toISOString(),
          stack: error.stack
        }
      };
      
      // Send error notifications to admins
      await sendNotification('email', errorData, { recipients: 'admins' });
      
    } catch (notifError) {
      console.error('❌ Failed to send error notification:', notifError);
    }
  }

  updateNextRunTimes() {
    const now = new Date();
    
    // Calculate next daily run (9:00 AM)
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let nextDaily = new Date(today.getTime() + 9 * 60 * 60 * 1000);
    
    if (nextDaily <= now) {
      nextDaily.setDate(nextDaily.getDate() + 1);
    }
    
    // Calculate next hourly run
    const nextHourly = new Date(now.getTime() + 60 * 60 * 1000);
    nextHourly.setMinutes(0, 0, 0);
    
    this.nextRun = {
      daily: nextDaily,
      hourly: nextHourly
    };
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      lastRun: this.lastRun,
      nextRun: this.nextRun,
      jobs: Array.from(this.jobs.keys())
    };
  }

  stopScheduler() {
    console.log('🛑 Stopping scheduler...');
    
    for (const [name, job] of this.jobs) {
      job.stop();
      console.log(`⏹️ Stopped ${name} job`);
    }
    
    this.jobs.clear();
    this.isRunning = false;
    
    console.log('✅ Scheduler stopped');
  }

  // Manual trigger for testing
  async triggerManualGeneration() {
    console.log('🔧 Manual insights generation triggered');
    return await this.generateDailyInsights();
  }
}

module.exports = new SchedulerService();
