/**
 * RecommendationWidget Component - AI-generated trading recommendations
 * 
 * Features:
 * - Buy/Sell/Hold recommendation with visual indicators
 * - Confidence strength meter
 * - Detailed reasoning explanation (expandable)
 * - Target price and time horizon
 * - Risk level assessment
 * - Historical performance tracking
 * - Explanation modal for recommendation methodology
 * 
 * Props:
 * - recommendation: Recommendation object with action, reasoning, etc.
 * - currentPrice: Current instrument price for comparison
 * - onExplainMethodology: Callback to show detailed explanation
 * - showDetails: Whether to show expanded details by default
 * 
 * Data Format Expected:
 * {
 *   action: 'buy' | 'sell' | 'hold',
 *   strength: number (0-1),
 *   reasoning: string,
 *   targetPrice?: number,
 *   timeHorizon: 'short' | 'medium' | 'long',
 *   riskLevel: 'low' | 'medium' | 'high',
 *   generatedAt: Date
 * }
 */

import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Target, 
  Clock, 
  AlertTriangle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Bot,
  Shield,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Recommendation } from '@/types/sentiment';

interface RecommendationWidgetProps {
  recommendation: Recommendation;
  currentPrice: number;
  onExplainMethodology?: () => void;
  showDetails?: boolean;
  className?: string;
}

const actionConfig = {
  buy: {
    icon: TrendingUp,
    color: 'text-sentiment-positive',
    bgColor: 'bg-sentiment-positive/10',
    borderColor: 'border-sentiment-positive/20',
    label: 'BUY',
    description: 'Positive outlook, recommend accumulating'
  },
  sell: {
    icon: TrendingDown,
    color: 'text-sentiment-negative',
    bgColor: 'bg-sentiment-negative/10',
    borderColor: 'border-sentiment-negative/20',
    label: 'SELL',
    description: 'Negative outlook, recommend reducing position'
  },
  hold: {
    icon: Minus,
    color: 'text-sentiment-neutral',
    bgColor: 'bg-sentiment-neutral/10',
    borderColor: 'border-sentiment-neutral/20',
    label: 'HOLD',
    description: 'Neutral outlook, maintain current position'
  }
};

const riskConfig = {
  low: { color: 'text-sentiment-positive', label: 'Low Risk', icon: Shield },
  medium: { color: 'text-sentiment-neutral', label: 'Medium Risk', icon: AlertTriangle },
  high: { color: 'text-sentiment-negative', label: 'High Risk', icon: Zap }
};

const timeHorizonLabels = {
  short: '1-3 months',
  medium: '3-12 months',
  long: '1+ years'
};

export function RecommendationWidget({ 
  recommendation, 
  currentPrice,
  onExplainMethodology,
  showDetails = false,
  className = ''
}: RecommendationWidgetProps) {
  const [isExpanded, setIsExpanded] = useState(showDetails);
  const [showMethodology, setShowMethodology] = useState(false);

  const config = actionConfig[recommendation.action];
  const riskConfig_local = riskConfig[recommendation.riskLevel];
  const ActionIcon = config.icon;
  const RiskIcon = riskConfig_local.icon;

  const priceChange = recommendation.targetPrice ? 
    ((recommendation.targetPrice - currentPrice) / currentPrice) * 100 : null;

  const strengthPercentage = recommendation.strength * 100;

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={`financial-card p-6 ${className}`}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${config.bgColor}`}>
              <Bot className={`h-5 w-5 ${config.color}`} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">AI Recommendation</h3>
              <p className="text-sm text-muted-foreground">
                Generated {formatTimeAgo(recommendation.generatedAt)}
              </p>
            </div>
          </div>
          
          <Dialog open={showMethodology} onOpenChange={setShowMethodology}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm">
                <HelpCircle className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Recommendation Methodology</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <p>
                  Our AI recommendation system analyzes multiple data sources to generate trading suggestions:
                </p>
                <ul className="space-y-2 ml-4">
                  <li>• <strong>Sentiment Analysis:</strong> News, social media, and analyst reports</li>
                  <li>• <strong>Technical Indicators:</strong> Price trends, volume, and momentum</li>
                  <li>• <strong>Fundamental Data:</strong> Financial metrics and earnings</li>
                  <li>• <strong>Market Context:</strong> Economic events and sector performance</li>
                  <li>• <strong>Risk Assessment:</strong> Volatility and correlation analysis</li>
                </ul>
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    This is AI-generated analysis for informational purposes only. 
                    Not financial advice. Please conduct your own research and consult 
                    with financial professionals before making investment decisions.
                  </AlertDescription>
                </Alert>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Main Recommendation Display */}
        <div className="space-y-4">
          {/* Action and Confidence */}
          <div className="flex items-center justify-between">
            <div className={`flex items-center space-x-4 p-4 rounded-lg border ${config.borderColor} ${config.bgColor}`}>
              <ActionIcon className={`h-8 w-8 ${config.color}`} />
              <div>
                <div className={`text-2xl font-bold ${config.color}`}>
                  {config.label}
                </div>
                <p className="text-sm text-muted-foreground">
                  {config.description}
                </p>
              </div>
            </div>
            
            <div className="text-right space-y-2">
              <div className="text-sm text-muted-foreground">Confidence</div>
              <div className="flex items-center space-x-2">
                <Progress value={strengthPercentage} className="w-24 h-2" />
                <span className="text-lg font-bold data-point">
                  {strengthPercentage.toFixed(0)}%
                </span>
              </div>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Target Price */}
            {recommendation.targetPrice && (
              <div className="text-center space-y-1">
                <div className="flex items-center justify-center space-x-1">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Target Price</span>
                </div>
                <div className="text-xl font-bold data-point">
                  ${recommendation.targetPrice.toFixed(2)}
                </div>
                {priceChange !== null && (
                  <Badge 
                    variant={priceChange >= 0 ? "default" : "destructive"}
                    className="text-xs"
                  >
                    {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(1)}%
                  </Badge>
                )}
              </div>
            )}

            {/* Time Horizon */}
            <div className="text-center space-y-1">
              <div className="flex items-center justify-center space-x-1">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Time Horizon</span>
              </div>
              <div className="text-xl font-bold capitalize">
                {recommendation.timeHorizon}
              </div>
              <div className="text-xs text-muted-foreground">
                {timeHorizonLabels[recommendation.timeHorizon]}
              </div>
            </div>

            {/* Risk Level */}
            <div className="text-center space-y-1">
              <div className="flex items-center justify-center space-x-1">
                <RiskIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Risk Level</span>
              </div>
              <div className={`text-xl font-bold ${riskConfig_local.color}`}>
                {recommendation.riskLevel.toUpperCase()}
              </div>
              <div className="text-xs text-muted-foreground">
                {riskConfig_local.label}
              </div>
            </div>
          </div>
        </div>

        {/* Reasoning (Expandable) */}
        <div className="space-y-3">
          <Button
            variant="ghost"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full justify-between p-0 h-auto text-left"
          >
            <span className="font-medium">Reasoning & Analysis</span>
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>

          {isExpanded && (
            <div className="space-y-4 animate-slide-up">
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm leading-relaxed">
                  {recommendation.reasoning}
                </p>
              </div>

              {/* Disclaimer */}
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  <strong>Disclaimer:</strong> This recommendation is generated by AI for informational 
                  purposes only and should not be considered as financial advice. Past performance 
                  does not guarantee future results. Please conduct your own research and consider 
                  your risk tolerance before making investment decisions.
                </AlertDescription>
              </Alert>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="text-xs text-muted-foreground">
            Based on sentiment analysis and market data
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={() => setShowMethodology(true)}>
              How it works
            </Button>
            <Button variant="outline" size="sm">
              Export Analysis
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}