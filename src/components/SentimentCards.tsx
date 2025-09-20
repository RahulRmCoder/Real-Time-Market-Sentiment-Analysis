/**
 * SentimentCards Component - Display sentiment data for different sources
 * 
 * Features:
 * - Individual cards for News, Social Media, Economic Events, and Reports
 * - Mini trend charts for each source
 * - Summary text and data point counts
 * - Hover effects and animations
 * - Expandable details view
 * 
 * Props:
 * - sources: Object containing sentiment data for each source type
 * - onSourceClick: Callback when user clicks on a source card for details
 * 
 * Data Format Expected:
 * {
 *   news: SentimentSource,
 *   social: SentimentSource,
 *   economic: SentimentSource,
 *   reports: SentimentSource
 * }
 */

import React from 'react';
import { 
  Newspaper, 
  MessageCircle, 
  Globe, 
  FileText, 
  TrendingUp, 
  TrendingDown,
  Minus,
  BarChart3
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { SentimentSource } from '@/types/sentiment';

interface SentimentCardsProps {
  sources: {
    news: SentimentSource;
    social: SentimentSource;
    economic: SentimentSource;
    reports: SentimentSource;
  };
  onSourceClick?: (sourceType: string) => void;
}

const sourceConfig = {
  news: {
    icon: Newspaper,
    title: 'News Sentiment',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10'
  },
  social: {
    icon: MessageCircle,
    title: 'Social Media',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10'
  },
  economic: {
    icon: Globe,
    title: 'Economic Events',
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10'
  },
  reports: {
    icon: FileText,
    title: 'Financial Reports',
    color: 'text-green-500',
    bgColor: 'bg-green-500/10'
  }
};

function SentimentCard({ 
  source, 
  config, 
  onClick 
}: { 
  source: SentimentSource; 
  config: typeof sourceConfig[keyof typeof sourceConfig];
  onClick?: () => void;
}) {
  const { sentiment, trend, summary, count } = source;
  const category = sentiment.overall >= 3.5 ? 'positive' : 
                  sentiment.overall >= 2.5 ? 'neutral' : 'negative';
  
  // Prepare trend data for mini chart
  const chartData = trend.slice(-7).map((point, index) => ({
    index,
    value: point.sentiment
  }));
  
  const getTrendIcon = () => {
    if (trend.length < 2) return Minus;
    const current = trend[trend.length - 1].sentiment;
    const previous = trend[trend.length - 2].sentiment;
    
    if (current > previous) return TrendingUp;
    if (current < previous) return TrendingDown;
    return Minus;
  };
  
  const TrendIcon = getTrendIcon();
  const trendColor = trend.length >= 2 ? 
    (trend[trend.length - 1].sentiment > trend[trend.length - 2].sentiment ? 
      'text-sentiment-positive' : 'text-sentiment-negative') : 
    'text-muted-foreground';

  return (
    <div 
      className="financial-card p-4 cursor-pointer hover:shadow-lg transition-all duration-300 animate-fade-in-up group"
      onClick={onClick}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${config.bgColor}`}>
              <config.icon className={`h-5 w-5 ${config.color}`} />
            </div>
            <div>
              <h3 className="font-medium">{config.title}</h3>
              <p className="text-xs text-muted-foreground">{count.toLocaleString()} data points</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <TrendIcon className={`h-4 w-4 ${trendColor}`} />
            <Badge 
              variant="outline" 
              className={`sentiment-${category} border-0`}
            >
              {sentiment.overall.toFixed(1)}
            </Badge>
          </div>
        </div>
        
        {/* Mini Trend Chart */}
        <div className="h-16 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis hide />
              <YAxis hide domain={[0, 5]} />
              <Line
                type="monotone"
                dataKey="value"
                stroke={`hsl(var(--sentiment-${category}))`}
                strokeWidth={2}
                dot={false}
                strokeDasharray="3 0"
                className="animate-chart-draw"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        {/* Summary */}
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {summary}
          </p>
          
          {/* Sentiment Distribution */}
          <div className="flex items-center space-x-4 text-xs">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 rounded-full bg-sentiment-positive" />
              <span>{sentiment.positive}%</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 rounded-full bg-sentiment-neutral" />
              <span>{sentiment.neutral}%</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 rounded-full bg-sentiment-negative" />
              <span>{sentiment.negative}%</span>
            </div>
          </div>
        </div>
        
        {/* Confidence & Last Updated */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center space-x-1">
            <BarChart3 className="h-3 w-3" />
            <span>Confidence: {(sentiment.confidence * 100).toFixed(0)}%</span>
          </div>
          <span>
            {new Date(sentiment.lastUpdated).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
        </div>
      </div>
    </div>
  );
}

export function SentimentCards({ sources, onSourceClick }: SentimentCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {Object.entries(sources).map(([sourceType, source]) => (
        <SentimentCard
          key={sourceType}
          source={source}
          config={sourceConfig[sourceType as keyof typeof sourceConfig]}
          onClick={() => onSourceClick?.(sourceType)}
        />
      ))}
    </div>
  );
}