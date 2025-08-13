import React from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Activity, 
  Zap, 
  Lightbulb,
  BarChart3,
  Clock,
  Target,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';

import MetricCard from '../components/MetricCard';
import InsightCard from '../components/InsightCard';
import ChartCard from '../components/ChartCard';
import WeatherWidget from '../components/WeatherWidget';
import NewsWidget from '../components/NewsWidget';
import TrendingTopicsWidget from '../components/TrendingTopicsWidget';

const Dashboard: React.FC = () => {
  // Mock data - in real app this would come from API
  const metrics = [
    {
      title: 'Total Insights',
      value: '1,247',
      change: '+12.5%',
      changeType: 'positive' as const,
      icon: Lightbulb,
      description: 'AI-generated insights',
      color: 'primary'
    },
    {
      title: 'Active Users',
      value: '892',
      change: '+8.2%',
      changeType: 'positive' as const,
      icon: Users,
      description: 'Monthly active users',
      color: 'success'
    },
    {
      title: 'Data Sources',
      value: '15',
      change: '+2',
      changeType: 'positive' as const,
      icon: Activity,
      description: 'Connected APIs',
      color: 'accent'
    },
    {
      title: 'Processing Time',
      value: '2.3s',
      change: '-15.2%',
      changeType: 'negative' as const,
      icon: Zap,
      description: 'Average response time',
      color: 'warning'
    }
  ];

  const recentInsights = [
    {
      id: 1,
      title: 'AI Breakthrough in Medical Diagnosis',
      summary: 'New AI system shows unprecedented accuracy in early disease detection, potentially revolutionizing healthcare diagnostics.',
      sentiment: 'positive' as const,
      confidence: 0.94,
      categories: ['technology', 'health'],
      timestamp: '2 hours ago',
      source: 'AI Analysis'
    },
    {
      id: 2,
      title: 'Global Market Trends Analysis',
      summary: 'Financial markets show mixed signals with technology stocks leading gains while traditional sectors face headwinds.',
      sentiment: 'neutral' as const,
      confidence: 0.87,
      categories: ['business', 'finance'],
      timestamp: '4 hours ago',
      source: 'AI Analysis'
    },
    {
      id: 3,
      title: 'Climate Action Progress Report',
      summary: 'Renewable energy adoption accelerates globally, with solar and wind power reaching new milestones in key markets.',
      sentiment: 'positive' as const,
      confidence: 0.91,
      categories: ['environment', 'technology'],
      timestamp: '6 hours ago',
      source: 'AI Analysis'
    }
  ];

  const chartData = {
    insights: [
      { date: 'Mon', count: 12 },
      { date: 'Tue', count: 19 },
      { date: 'Wed', count: 15 },
      { date: 'Thu', count: 22 },
      { date: 'Fri', count: 18 },
      { date: 'Sat', count: 14 },
      { date: 'Sun', count: 16 }
    ],
    sentiment: [
      { sentiment: 'Positive', count: 45 },
      { sentiment: 'Neutral', count: 35 },
      { sentiment: 'Negative', count: 20 }
    ]
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <>
      <Helmet>
        <title>Dashboard - Daily Insights</title>
        <meta name="description" content="AI-powered dashboard with real-time insights and analytics" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome to Daily Insights
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Your AI-powered dashboard for intelligent decision making
          </p>
          <div className="flex items-center justify-center space-x-2 mt-4">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
        </motion.div>

        {/* Metrics Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {metrics.map((metric, index) => (
            <motion.div key={metric.title} variants={itemVariants}>
              <MetricCard {...metric} />
            </motion.div>
          ))}
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Column - Charts and Analytics */}
          <div className="xl:col-span-2 space-y-6">
            {/* Insights Chart */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <ChartCard
                title="Insights Generated This Week"
                subtitle="Daily trend of AI-generated insights"
                data={chartData.insights}
                type="line"
                className="h-80"
              />
            </motion.div>

            {/* Recent Insights */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Recent Insights
                </h2>
                <button className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium">
                  View All
                </button>
              </div>
              <div className="space-y-4">
                {recentInsights.map((insight, index) => (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                  >
                    <InsightCard {...insight} />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column - Widgets */}
          <div className="space-y-6">
            {/* Weather Widget */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <WeatherWidget />
            </motion.div>

            {/* Trending Topics */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <TrendingTopicsWidget />
            </motion.div>

            {/* News Widget */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <NewsWidget />
            </motion.div>

            {/* System Status */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-soft p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                System Status
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">AI Processing</span>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600 dark:text-green-400">Active</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Data Sources</span>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600 dark:text-green-400">Connected</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">API Health</span>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600 dark:text-green-400">Healthy</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Last Sync</span>
                  <span className="text-sm text-gray-900 dark:text-white">2 min ago</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold mb-2">Need Custom Insights?</h3>
              <p className="text-primary-100">
                Generate personalized insights based on your specific interests and requirements.
              </p>
            </div>
            <button className="bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors">
              Generate Custom Insight
            </button>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default Dashboard;
