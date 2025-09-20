/**
 * Market Sentiment Dashboard Type Definitions
 * All data structures used across the dashboard components
 */

export interface Instrument {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface SentimentScore {
  overall: number; // 0-5 scale
  positive: number; // percentage
  neutral: number; // percentage
  negative: number; // percentage
  confidence: number; // 0-1 scale
  lastUpdated: Date;
}

export interface SentimentSource {
  type: 'news' | 'social' | 'economic' | 'reports';
  sentiment: SentimentScore;
  trend: TrendPoint[];
  summary: string;
  count: number; // number of data points analyzed
}

export interface TrendPoint {
  timestamp: Date;
  sentiment: number;
  volume: number; // number of mentions/articles
}

export interface NewsItem {
  id: string;
  headline: string;
  source: string;
  publishedAt: Date;
  summary: string;
  sentiment: number; // -1 to 1
  category: 'earnings' | 'merger' | 'regulatory' | 'general' | 'economic';
  url?: string;
  relevanceScore: number; // 0-1
}

export interface SocialPost {
  id: string;
  platform: 'twitter' | 'reddit' | 'linkedin';
  content: string;
  author: string;
  publishedAt: Date;
  sentiment: number;
  engagement: number; // likes, shares, etc.
  influence: number; // author influence score
}

export interface EconomicEvent {
  id: string;
  title: string;
  description: string;
  date: Date;
  impact: 'high' | 'medium' | 'low';
  sentiment: number;
  category: 'monetary' | 'fiscal' | 'trade' | 'geopolitical' | 'natural';
  relevance: number; // 0-1 how relevant to the instrument
}

export interface WordCloudItem {
  text: string;
  value: number; // frequency
  sentiment: number; // average sentiment for this word
}

export interface Recommendation {
  action: 'buy' | 'sell' | 'hold';
  strength: number; // 0-1 confidence
  reasoning: string;
  targetPrice?: number;
  timeHorizon: 'short' | 'medium' | 'long';
  riskLevel: 'low' | 'medium' | 'high';
  generatedAt: Date;
}

export interface DashboardData {
  instrument: Instrument;
  sentiment: {
    overall: SentimentScore;
    sources: {
      news: SentimentSource;
      social: SentimentSource;
      economic: SentimentSource;
      reports: SentimentSource;
    };
  };
  news: NewsItem[];
  socialPosts: SocialPost[];
  economicEvents: EconomicEvent[];
  wordCloud: WordCloudItem[];
  recommendation: Recommendation;
  lastRefresh: Date;
}

export interface RefreshSettings {
  enabled: boolean;
  intervalMinutes: number;
}

export type TimeRange = 'day' | 'week' | 'month' | 'quarter' | 'year';

export type ThemeMode = 'light' | 'dark';