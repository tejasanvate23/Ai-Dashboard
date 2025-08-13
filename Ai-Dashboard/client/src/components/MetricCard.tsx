import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative';
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  color: 'primary' | 'success' | 'warning' | 'error' | 'accent';
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  description,
  color
}) => {
  const colorClasses = {
    primary: {
      bg: 'bg-primary-50 dark:bg-primary-900/20',
      icon: 'text-primary-600 dark:text-primary-400',
      border: 'border-primary-200 dark:border-primary-700',
      change: 'text-primary-600 dark:text-primary-400'
    },
    success: {
      bg: 'bg-success-50 dark:bg-success-900/20',
      icon: 'text-success-600 dark:text-success-400',
      border: 'border-success-200 dark:border-success-700',
      change: 'text-success-600 dark:text-success-400'
    },
    warning: {
      bg: 'bg-warning-50 dark:bg-warning-900/20',
      icon: 'text-warning-600 dark:text-warning-400',
      border: 'border-warning-200 dark:border-warning-700',
      change: 'text-warning-600 dark:text-warning-400'
    },
    error: {
      bg: 'bg-error-50 dark:bg-error-900/20',
      icon: 'text-error-600 dark:text-error-400',
      border: 'border-error-200 dark:border-error-700',
      change: 'text-error-600 dark:text-error-400'
    },
    accent: {
      bg: 'bg-accent-50 dark:bg-accent-900/20',
      icon: 'text-accent-600 dark:text-accent-400',
      border: 'border-accent-200 dark:border-accent-700',
      change: 'text-accent-600 dark:text-accent-400'
    }
  };

  const currentColor = colorClasses[color];

  return (
    <motion.div
      whileHover={{ 
        y: -4,
        transition: { duration: 0.2 }
      }}
      className={`relative overflow-hidden rounded-xl border ${currentColor.border} ${currentColor.bg} p-6 transition-all duration-300 hover:shadow-medium`}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-gradient-to-br from-current to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className={`p-2 rounded-lg ${currentColor.bg} border ${currentColor.border}`}>
            <Icon className={`h-6 w-6 ${currentColor.icon}`} />
          </div>
          <div className="flex items-center space-x-1">
            {changeType === 'positive' ? (
              <TrendingUp className="h-4 w-4 text-success-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-error-500" />
            )}
            <span className={`text-sm font-medium ${currentColor.change}`}>
              {change}
            </span>
          </div>
        </div>

        {/* Value */}
        <div className="mb-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="text-3xl font-bold text-gray-900 dark:text-white"
          >
            {value}
          </motion.div>
        </div>

        {/* Title and Description */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            {title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {description}
          </p>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 -mt-2 -mr-2">
          <div className={`w-16 h-16 rounded-full ${currentColor.bg} opacity-20`}></div>
        </div>
        <div className="absolute bottom-0 left-0 -mb-2 -ml-2">
          <div className={`w-12 h-12 rounded-full ${currentColor.bg} opacity-10`}></div>
        </div>
      </div>

      {/* Hover Effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
        initial={{ x: '-100%' }}
        whileHover={{ x: '100%' }}
        transition={{ duration: 0.6 }}
      />
    </motion.div>
  );
};

export default MetricCard;
