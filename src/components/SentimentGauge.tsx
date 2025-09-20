/**
 * SentimentGauge Component - Circular gauge displaying overall sentiment score
 * 
 * Features:
 * - Animated circular progress indicator
 * - Color-coded sentiment levels (red/yellow/green)
 * - Large sentiment score display
 * - Confidence indicator
 * - Breakdown of positive/neutral/negative percentages
 * 
 * Props:
 * - sentiment: SentimentScore object with overall score and breakdowns
 * - size: Optional size variant ('sm' | 'md' | 'lg')
 * - showBreakdown: Whether to show detailed percentage breakdown
 * 
 * Data Format Expected:
 * {
 *   overall: number (0-5 scale),
 *   positive: number (percentage),
 *   neutral: number (percentage), 
 *   negative: number (percentage),
 *   confidence: number (0-1 scale)
 * }
 */

import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { SentimentScore } from '@/types/sentiment';

interface SentimentGaugeProps {
  sentiment: SentimentScore;
  size?: 'sm' | 'md' | 'lg';
  showBreakdown?: boolean;
  className?: string;
}

export function SentimentGauge({ 
  sentiment, 
  size = 'md', 
  showBreakdown = true,
  className = '' 
}: SentimentGaugeProps) {
  const { overall, positive, neutral, negative, confidence } = sentiment;
  
  // Convert 0-5 scale to percentage for visual display
  const percentage = (overall / 5) * 100;
  
  // Determine sentiment category and color
  const getSentimentCategory = (score: number) => {
    if (score >= 3.5) return 'positive';
    if (score >= 2.5) return 'neutral';
    return 'negative';
  };
  
  const category = getSentimentCategory(overall);
  
  // Size configurations
  const sizeConfig = {
    sm: { radius: 40, stroke: 6, textSize: 'text-lg', container: 'w-24 h-24' },
    md: { radius: 60, stroke: 8, textSize: 'text-2xl', container: 'w-36 h-36' },
    lg: { radius: 80, stroke: 10, textSize: 'text-3xl', container: 'w-48 h-48' }
  };
  
  const config = sizeConfig[size];
  const circumference = 2 * Math.PI * config.radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  return (
    <div className={`financial-card p-6 ${className}`}>
      <div className="flex flex-col items-center space-y-4">
        {/* Circular Gauge */}
        <div className={`relative ${config.container}`}>
          <svg
            className="transform -rotate-90"
            width={config.radius * 2 + config.stroke * 2}
            height={config.radius * 2 + config.stroke * 2}
          >
            {/* Background circle */}
            <circle
              cx={config.radius + config.stroke}
              cy={config.radius + config.stroke}
              r={config.radius}
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth={config.stroke}
              className="opacity-20"
            />
            
            {/* Progress circle */}
            <circle
              cx={config.radius + config.stroke}
              cy={config.radius + config.stroke}
              r={config.radius}
              fill="none"
              stroke={`hsl(var(--sentiment-${category}))`}
              strokeWidth={config.stroke}
              strokeLinecap="round"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-out animate-chart-draw"
            />
          </svg>
          
          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`font-bold ${config.textSize} data-point`}>
              {overall.toFixed(1)}
            </span>
            <span className="text-xs text-muted-foreground">/ 5.0</span>
            <div className="flex items-center mt-1">
              <div className={`w-2 h-2 rounded-full bg-sentiment-${category} mr-1`} />
              <span className="text-xs font-medium capitalize">{category}</span>
            </div>
          </div>
        </div>
        
        {/* Confidence Indicator */}
        <div className="flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">Confidence:</span>
          <div className="flex items-center space-x-1">
            <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${confidence * 100}%` }}
              />
            </div>
            <span className="text-sm font-medium data-point">
              {(confidence * 100).toFixed(0)}%
            </span>
          </div>
        </div>
        
        {/* Sentiment Breakdown */}
        {showBreakdown && (
          <div className="w-full space-y-3">
            <h4 className="text-sm font-medium text-center">Sentiment Breakdown</h4>
            
            <div className="space-y-2">
              {/* Positive */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-sentiment-positive" />
                  <span className="text-sm">Positive</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-sentiment-positive transition-all duration-500"
                      style={{ width: `${positive}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium data-point w-8">
                    {positive}%
                  </span>
                </div>
              </div>
              
              {/* Neutral */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Minus className="h-4 w-4 text-sentiment-neutral" />
                  <span className="text-sm">Neutral</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-sentiment-neutral transition-all duration-500"
                      style={{ width: `${neutral}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium data-point w-8">
                    {neutral}%
                  </span>
                </div>
              </div>
              
              {/* Negative */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingDown className="h-4 w-4 text-sentiment-negative" />
                  <span className="text-sm">Negative</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-sentiment-negative transition-all duration-500"
                      style={{ width: `${negative}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium data-point w-8">
                    {negative}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}