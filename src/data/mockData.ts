/**
 * Mock data for Market Sentiment Dashboard
 * Used for demonstration and testing purposes
 * 
 * Note: All data is simulated for UI demonstration
 * In production, this would be replaced with real API calls
 */

import { DashboardData, NewsItem, SocialPost, EconomicEvent, WordCloudItem, TrendPoint } from '../types/sentiment';

// Generate trend data for the last 30 days
const generateTrendData = (baseScore: number, volatility: number = 0.3): TrendPoint[] => {
  const data: TrendPoint[] = [];
  const now = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    const sentiment = Math.max(0, Math.min(5, 
      baseScore + (Math.random() - 0.5) * volatility * 2
    ));
    
    data.push({
      timestamp: date,
      sentiment,
      volume: Math.floor(Math.random() * 100) + 50
    });
  }
  
  return data;
};

export const mockDashboardData: DashboardData = {
  instrument: {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 185.43,
    change: 2.34,
    changePercent: 1.28
  },
  
  sentiment: {
    overall: {
      overall: 4.2,
      positive: 65,
      neutral: 25,
      negative: 10,
      confidence: 0.87,
      lastUpdated: new Date()
    },
    
    sources: {
      news: {
        type: 'news',
        sentiment: {
          overall: 4.1,
          positive: 62,
          neutral: 28,
          negative: 10,
          confidence: 0.85,
          lastUpdated: new Date()
        },
        trend: generateTrendData(4.1, 0.4),
        summary: 'Positive earnings outlook and strong iPhone 15 sales driving optimistic coverage',
        count: 847
      },
      
      social: {
        type: 'social',
        sentiment: {
          overall: 4.3,
          positive: 68,
          neutral: 22,
          negative: 10,
          confidence: 0.79,
          lastUpdated: new Date()
        },
        trend: generateTrendData(4.3, 0.5),
        summary: 'Strong community enthusiasm for Vision Pro and AI features',
        count: 12453
      },
      
      economic: {
        type: 'economic',
        sentiment: {
          overall: 3.8,
          positive: 55,
          neutral: 35,
          negative: 10,
          confidence: 0.92,
          lastUpdated: new Date()
        },
        trend: generateTrendData(3.8, 0.3),
        summary: 'Mixed signals from supply chain constraints and consumer spending concerns',
        count: 156
      },
      
      reports: {
        type: 'reports',
        sentiment: {
          overall: 4.4,
          positive: 72,
          neutral: 23,
          negative: 5,
          confidence: 0.94,
          lastUpdated: new Date()
        },
        trend: generateTrendData(4.4, 0.2),
        summary: 'Analyst upgrades following strong quarterly results and guidance raise',
        count: 23
      }
    }
  },
  
  news: [
    {
      id: '1',
      headline: 'Apple Reports Record Q4 Earnings, Beats Wall Street Expectations',
      source: 'Financial Times',
      publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      summary: 'Apple\'s fiscal Q4 earnings exceeded analyst predictions with strong iPhone and Services revenue growth.',
      sentiment: 0.8,
      category: 'earnings',
      relevanceScore: 0.95
    },
    {
      id: '2',
      headline: 'iPhone 15 Pro Max Supply Constraints Expected to Ease by December',
      source: 'Reuters',
      publishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
      summary: 'Production ramp-up in China is addressing initial supply shortages for premium iPhone models.',
      sentiment: 0.6,
      category: 'general',
      relevanceScore: 0.88
    },
    {
      id: '3',
      headline: 'Apple Vision Pro Developer Ecosystem Shows Strong Early Adoption',
      source: 'TechCrunch',
      publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
      summary: 'Over 1,000 developers have joined the Vision Pro program, signaling healthy ecosystem development.',
      sentiment: 0.7,
      category: 'general',
      relevanceScore: 0.82
    },
    {
      id: '4',
      headline: 'EU Regulatory Pressure on App Store Policies Intensifies',
      source: 'Bloomberg',
      publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      summary: 'New Digital Markets Act provisions may force additional App Store policy changes in 2024.',
      sentiment: -0.4,
      category: 'regulatory',
      relevanceScore: 0.76
    },
    {
      id: '5',
      headline: 'Apple Services Revenue Hits New All-Time High in Q4',
      source: 'Wall Street Journal',
      publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      summary: 'Services segment growth of 16% year-over-year demonstrates successful diversification strategy.',
      sentiment: 0.9,
      category: 'earnings',
      relevanceScore: 0.93
    }
  ],
  
  socialPosts: [
    {
      id: '1',
      platform: 'twitter',
      content: 'Apple\'s Q4 numbers are insane. $AAPL to the moon 🚀 Services revenue growth is the real story here.',
      author: '@TechInvestor99',
      publishedAt: new Date(Date.now() - 30 * 60 * 1000),
      sentiment: 0.85,
      engagement: 1247,
      influence: 0.73
    },
    {
      id: '2',
      platform: 'reddit',
      content: 'Anyone else think Apple is overvalued at these levels? P/E ratio seems stretched compared to historical averages.',
      author: 'ValueInvestor2023',
      publishedAt: new Date(Date.now() - 45 * 60 * 1000),
      sentiment: -0.3,
      engagement: 89,
      influence: 0.45
    },
    {
      id: '3',
      platform: 'linkedin',
      content: 'Apple\'s ecosystem strategy continues to pay dividends. The Services growth trajectory is remarkable.',
      author: 'Sarah Chen, Portfolio Manager',
      publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      sentiment: 0.7,
      engagement: 456,
      influence: 0.82
    }
  ],
  
  economicEvents: [
    {
      id: '1',
      title: 'Fed Interest Rate Decision',
      description: 'Federal Reserve maintains current rates, signals data-dependent approach for 2024',
      date: new Date(Date.now() - 48 * 60 * 60 * 1000),
      impact: 'high',
      sentiment: 0.2,
      category: 'monetary',
      relevance: 0.75
    },
    {
      id: '2',
      title: 'China Manufacturing PMI Beats Expectations',
      description: 'October PMI reading of 51.2 suggests stabilizing manufacturing sector',
      date: new Date(Date.now() - 72 * 60 * 60 * 1000),
      impact: 'medium',
      sentiment: 0.6,
      category: 'trade',
      relevance: 0.68
    },
    {
      id: '3',
      title: 'US Consumer Confidence Index Declines',
      description: 'October reading drops to 102.6, below economist expectations of 105.0',
      date: new Date(Date.now() - 96 * 60 * 60 * 1000),
      impact: 'medium',
      sentiment: -0.3,
      category: 'fiscal',
      relevance: 0.71
    }
  ],
  
  wordCloud: [
    { text: 'earnings', value: 450, sentiment: 0.8 },
    { text: 'iPhone', value: 380, sentiment: 0.6 },
    { text: 'services', value: 320, sentiment: 0.9 },
    { text: 'growth', value: 280, sentiment: 0.7 },
    { text: 'revenue', value: 260, sentiment: 0.5 },
    { text: 'Vision Pro', value: 240, sentiment: 0.8 },
    { text: 'AI features', value: 220, sentiment: 0.6 },
    { text: 'ecosystem', value: 200, sentiment: 0.7 },
    { text: 'innovation', value: 180, sentiment: 0.8 },
    { text: 'supply chain', value: 160, sentiment: -0.2 },
    { text: 'regulation', value: 140, sentiment: -0.5 },
    { text: 'competition', value: 120, sentiment: -0.3 },
    { text: 'margins', value: 110, sentiment: 0.4 },
    { text: 'market share', value: 100, sentiment: 0.2 },
    { text: 'dividends', value: 90, sentiment: 0.6 },
    { text: 'buyback', value: 80, sentiment: 0.5 },
    { text: 'premium', value: 75, sentiment: 0.3 },
    { text: 'subscriptions', value: 70, sentiment: 0.8 },
    { text: 'upgrade cycle', value: 65, sentiment: 0.4 },
    { text: 'China market', value: 60, sentiment: -0.1 }
  ],
  
  recommendation: {
    action: 'buy',
    strength: 0.78,
    reasoning: 'Strong Q4 earnings performance, robust Services growth (16% YoY), and promising Vision Pro ecosystem development support a positive outlook. While regulatory headwinds persist, the company\'s diversification strategy and premium positioning provide defensive characteristics. Current valuation appears reasonable given long-term growth prospects.',
    targetPrice: 200.00,
    timeHorizon: 'medium',
    riskLevel: 'medium',
    generatedAt: new Date()
  },
  
  lastRefresh: new Date()
};

// Alternative mock data for testing different scenarios
export const mockBearishData: DashboardData = {
  ...mockDashboardData,
  instrument: {
    symbol: 'NFLX',
    name: 'Netflix Inc.',
    price: 387.23,
    change: -8.45,
    changePercent: -2.14
  },
  sentiment: {
    overall: {
      overall: 2.3,
      positive: 25,
      neutral: 35,
      negative: 40,
      confidence: 0.82,
      lastUpdated: new Date()
    },
    sources: {
      news: {
        type: 'news',
        sentiment: {
          overall: 2.1,
          positive: 22,
          neutral: 38,
          negative: 40,
          confidence: 0.88,
          lastUpdated: new Date()
        },
        trend: generateTrendData(2.1, 0.6),
        summary: 'Subscriber growth concerns and increased competition pressure sentiment',
        count: 523
      },
      social: {
        type: 'social',
        sentiment: {
          overall: 2.2,
          positive: 28,
          neutral: 32,
          negative: 40,
          confidence: 0.74,
          lastUpdated: new Date()
        },
        trend: generateTrendData(2.2, 0.7),
        summary: 'Mixed reactions to recent content strategy and price increases',
        count: 8934
      },
      economic: {
        type: 'economic',
        sentiment: {
          overall: 2.5,
          positive: 30,
          neutral: 40,
          negative: 30,
          confidence: 0.85,
          lastUpdated: new Date()
        },
        trend: generateTrendData(2.5, 0.4),
        summary: 'Consumer spending pressures affecting streaming subscription decisions',
        count: 67
      },
      reports: {
        type: 'reports',
        sentiment: {
          overall: 2.4,
          positive: 25,
          neutral: 50,
          negative: 25,
          confidence: 0.91,
          lastUpdated: new Date()
        },
        trend: generateTrendData(2.4, 0.3),
        summary: 'Analyst downgrades following weak subscriber guidance',
        count: 18
      }
    }
  },
  recommendation: {
    action: 'hold',
    strength: 0.65,
    reasoning: 'While near-term headwinds from increased competition and subscriber growth challenges are concerning, Netflix\'s content investment and international expansion provide long-term value. Current weakness may present opportunity for patient investors.',
    timeHorizon: 'long',
    riskLevel: 'high',
    generatedAt: new Date()
  }
};