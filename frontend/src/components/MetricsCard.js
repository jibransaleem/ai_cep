import React from 'react';
import { Clock, Target, RotateCcw, CheckCircle, XCircle } from 'lucide-react';

const MetricsCard = ({ result, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="metrics-loading">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white rounded-xl p-4 shadow-md animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
            <div className="h-8 bg-gray-300 rounded w-16"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!result) return null;

  const metrics = [
    {
      icon: result.success ? CheckCircle : XCircle,
      label: 'Status',
      value: result.success ? 'Success' : 'Failed',
      color: result.success ? 'text-green-600' : 'text-red-600',
      bgColor: result.success ? 'bg-green-50' : 'bg-red-50',
      testId: 'metric-status'
    },
    {
      icon: Target,
      label: 'Iterations',
      value: result.iterations?.toLocaleString() || 0,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      testId: 'metric-iterations'
    },
    {
      icon: Clock,
      label: 'Runtime',
      value: `${(result.runtime * 1000).toFixed(2)}ms`,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      testId: 'metric-runtime'
    },
  ];

  if (result.restarts !== undefined) {
    metrics.push({
      icon: RotateCcw,
      label: 'Restarts',
      value: result.restarts,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      testId: 'metric-restarts'
    });
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="metrics-card">
      {metrics.map((metric, idx) => {
        const Icon = metric.icon;
        return (
          <div
            key={idx}
            data-testid={metric.testId}
            className={`${metric.bgColor} rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow`}
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon className={`w-5 h-5 ${metric.color}`} />
              <span className="text-sm font-medium text-gray-600">{metric.label}</span>
            </div>
            <div className={`text-2xl font-bold ${metric.color}`}>
              {metric.value}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MetricsCard;