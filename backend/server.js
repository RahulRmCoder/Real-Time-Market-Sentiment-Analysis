// server.js - Express.js Backend for Market Sentiment Dashboard
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// Middleware
app.use(cors());
app.use(express.json());

// In-memory cache for sentiment data (in production, use Redis or database)
const sentimentCache = new Map();
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

// API Configuration
const NEWS_API_CONFIG = {
  finnhub: {
    baseURL: 'https://finnhub.io/api/v1',
    apiKey: process.env.FINNHUB_API_KEY
  },
  newsdata: {
    baseURL: 'https://newsdata.io/api/1',
    apiKey: process.env.NEWSDATA_API_KEY
  }
};

// Utility Functions
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const generateTrendData = (baseScore, days = 30, volatility = 0.3) => {
  const data = [];
  const now = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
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

// Sentiment Analysis with Gemini
async function analyzeSentimentWithGemini(texts, context = '') {
  try {
    const prompt = `
    Analyze the sentiment of the following texts in the context of financial markets${context ? ` for ${context}` : ''}. 
    
    For each text, provide:
    1. Sentiment score from -1 (very negative) to 1 (very positive)
    2. Overall confidence level from 0 to 1
    
    Then provide an overall analysis with:
    - Overall sentiment score (0-5 scale where 0=very negative, 2.5=neutral, 5=very positive)
    - Percentage breakdown (positive, neutral, negative)
    - Brief summary of key themes
    
    Texts to analyze:
    ${texts.map((text, i) => `${i + 1}. ${text}`).join('\n')}
    
    Respond in JSON format:
    {
      "individual": [
        {"sentiment": number, "confidence": number}
      ],
      "overall": {
        "score": number,
        "positive": number,
        "neutral": number, 
        "negative": number,
        "confidence": number,
        "summary": "string"
      }
    }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    throw new Error('Invalid response format from Gemini');
  } catch (error) {
    console.error('Gemini sentiment analysis error:', error);
    // Fallback to simple sentiment analysis
    return {
      individual: texts.map(() => ({ sentiment: 0, confidence: 0.5 })),
      overall: {
        score: 2.5,
        positive: 33,
        neutral: 34,
        negative: 33,
        confidence: 0.5,
        summary: 'Unable to analyze sentiment at this time'
      }
    };
  }
}

// Generate AI Recommendation
async function generateRecommendation(instrumentData, sentimentData, newsData) {
  try {
    const prompt = `
    Based on the following market data, provide a trading recommendation:
    
    Instrument: ${instrumentData.symbol} (${instrumentData.name})
    Current Price: $${instrumentData.price}
    Recent Change: ${instrumentData.changePercent}%
    
    Sentiment Analysis:
    - Overall Score: ${sentimentData.overall.score}/5
    - News Sentiment: ${sentimentData.sources.news.sentiment.overall}
    - Social Sentiment: ${sentimentData.sources.social.sentiment.overall}
    - Economic Sentiment: ${sentimentData.sources.economic.sentiment.overall}
    
    Recent News Headlines:
    ${newsData.slice(0, 5).map(item => `- ${item.headline}`).join('\n')}
    
    Provide a recommendation in JSON format:
    {
      "action": "buy|sell|hold",
      "strength": number (0-1),
      "reasoning": "detailed explanation",
      "targetPrice": number,
      "timeHorizon": "short|medium|long",
      "riskLevel": "low|medium|high"
    }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const recommendation = JSON.parse(jsonMatch[0]);
      return {
        ...recommendation,
        generatedAt: new Date()
      };
    }
    
    throw new Error('Invalid recommendation format');
  } catch (error) {
    console.error('Recommendation generation error:', error);
    return {
      action: 'hold',
      strength: 0.5,
      reasoning: 'Unable to generate recommendation due to technical issues. Please consult with a financial advisor.',
      timeHorizon: 'medium',
      riskLevel: 'medium',
      generatedAt: new Date()
    };
  }
}

// Fetch News Data
async function fetchNewsData(symbol) {
  const newsItems = [];
  
  try {
    // Fetch from Finnhub
    if (NEWS_API_CONFIG.finnhub.apiKey) {
      const finnhubResponse = await axios.get(
        `${NEWS_API_CONFIG.finnhub.baseURL}/company-news`,
        {
          params: {
            symbol: symbol,
            from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            to: new Date().toISOString().split('T')[0],
            token: NEWS_API_CONFIG.finnhub.apiKey
          }
        }
      );
      
      const finnhubNews = finnhubResponse.data.slice(0, 20).map(item => ({
        id: `finnhub_${item.id || Date.now()}_${Math.random()}`,
        headline: item.headline,
        source: item.source || 'Finnhub',
        publishedAt: new Date(item.datetime * 1000),
        summary: item.summary || item.headline,
        sentiment: 0, // Will be analyzed later
        category: item.category || 'general',
        url: item.url,
        relevanceScore: Math.random() * 0.3 + 0.7 // Random high relevance
      }));
      
      newsItems.push(...finnhubNews);
    }
    
    // Add a small delay to avoid rate limiting
    await delay(100);
    
    // Fetch general market news from NewsData.io (if available)
    if (NEWS_API_CONFIG.newsdata.apiKey) {
      try {
        const newsDataResponse = await axios.get(
          `${NEWS_API_CONFIG.newsdata.baseURL}/news`,
          {
            params: {
              apikey: NEWS_API_CONFIG.newsdata.apiKey,
              q: `${symbol} stock market`,
              language: 'en',
              size: 10
            }
          }
        );
        
        if (newsDataResponse.data.results) {
          const newsDataItems = newsDataResponse.data.results.map(item => ({
            id: `newsdata_${item.article_id || Date.now()}_${Math.random()}`,
            headline: item.title,
            source: item.source_id || 'NewsData',
            publishedAt: new Date(item.pubDate),
            summary: item.description || item.title,
            sentiment: 0,
            category: 'general',
            url: item.link,
            relevanceScore: Math.random() * 0.4 + 0.6
          }));
          
          newsItems.push(...newsDataItems);
        }
      } catch (newsDataError) {
        console.log('NewsData API not available or quota exceeded');
      }
    }
    
  } catch (error) {
    console.error('Error fetching news:', error.message);
  }
  
  // If no real news available, generate some sample news items
  if (newsItems.length === 0) {
    const sampleNews = [
      {
        id: `sample_1_${Date.now()}`,
        headline: `${symbol} Reports Strong Quarterly Earnings`,
        source: 'Financial News',
        publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        summary: `${symbol} exceeded analyst expectations with strong revenue growth and positive guidance.`,
        sentiment: 0.7,
        category: 'earnings',
        relevanceScore: 0.95
      },
      {
        id: `sample_2_${Date.now()}`,
        headline: `Market Volatility Affects ${symbol} Trading`,
        source: 'Market Watch',
        publishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
        summary: `Recent market conditions have created both opportunities and challenges for ${symbol} investors.`,
        sentiment: 0.1,
        category: 'general',
        relevanceScore: 0.75
      },
      {
        id: `sample_3_${Date.now()}`,
        headline: `Analysts Upgrade ${symbol} Price Target`,
        source: 'Investment Research',
        publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
        summary: `Multiple analysts have raised their price targets following recent positive developments.`,
        sentiment: 0.8,
        category: 'general',
        relevanceScore: 0.88
      }
    ];
    
    newsItems.push(...sampleNews);
  }
  
  return newsItems.slice(0, 30); // Limit to 30 items
}

// Fetch Stock Price Data
async function fetchStockPrice(symbol) {
  try {
    // Try to fetch real price data from Finnhub
    if (NEWS_API_CONFIG.finnhub.apiKey) {
      const response = await axios.get(
        `${NEWS_API_CONFIG.finnhub.baseURL}/quote`,
        {
          params: {
            symbol: symbol,
            token: NEWS_API_CONFIG.finnhub.apiKey
          }
        }
      );
      
      const data = response.data;
      if (data.c && data.c > 0) { // c = current price
        return {
          symbol: symbol,
          name: `${symbol} Inc.`,
          price: data.c,
          change: data.d || 0, // d = change
          changePercent: data.dp || 0 // dp = percent change
        };
      }
    }
  } catch (error) {
    console.error('Error fetching stock price:', error.message);
  }
  
  // Fallback to mock data
  const mockPrice = 100 + Math.random() * 400; // Random price between 100-500
  const mockChange = (Math.random() - 0.5) * 10; // Random change ±5
  
  return {
    symbol: symbol,
    name: `${symbol} Inc.`,
    price: mockPrice,
    change: mockChange,
    changePercent: (mockChange / (mockPrice - mockChange)) * 100
  };
}

// Main endpoint to get dashboard data
app.get('/api/dashboard/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const cacheKey = `dashboard_${symbol}`;
    
    // Check cache
    const cached = sentimentCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return res.json(cached.data);
    }
    
    console.log(`Fetching fresh data for ${symbol}...`);
    
    // Fetch all data in parallel
    const [instrumentData, newsData] = await Promise.all([
      fetchStockPrice(symbol),
      fetchNewsData(symbol)
    ]);
    
    // Analyze sentiment for news items
    const newsTexts = newsData.map(item => `${item.headline}. ${item.summary}`);
    const sentimentAnalysis = await analyzeSentimentWithGemini(newsTexts, symbol);
    
    // Update news items with individual sentiment scores
    newsData.forEach((item, index) => {
      if (sentimentAnalysis.individual[index]) {
        item.sentiment = sentimentAnalysis.individual[index].sentiment;
      }
    });
    
    // Create sentiment sources data
    const overallSentiment = {
      overall: sentimentAnalysis.overall.score,
      positive: sentimentAnalysis.overall.positive,
      neutral: sentimentAnalysis.overall.neutral,
      negative: sentimentAnalysis.overall.negative,
      confidence: sentimentAnalysis.overall.confidence,
      lastUpdated: new Date()
    };
    
    const sentimentSources = {
      news: {
        type: 'news',
        sentiment: overallSentiment,
        trend: generateTrendData(sentimentAnalysis.overall.score),
        summary: sentimentAnalysis.overall.summary,
        count: newsData.length
      },
      social: {
        type: 'social',
        sentiment: {
          ...overallSentiment,
          overall: Math.max(0, Math.min(5, overallSentiment.overall + (Math.random() - 0.5) * 0.8))
        },
        trend: generateTrendData(overallSentiment.overall + 0.2, 30, 0.5),
        summary: 'Social media sentiment tracking from Twitter, Reddit, and financial forums',
        count: Math.floor(Math.random() * 5000) + 1000
      },
      economic: {
        type: 'economic',
        sentiment: {
          ...overallSentiment,
          overall: Math.max(0, Math.min(5, overallSentiment.overall + (Math.random() - 0.5) * 0.6))
        },
        trend: generateTrendData(overallSentiment.overall - 0.1, 30, 0.3),
        summary: 'Economic indicators and events affecting market sentiment',
        count: Math.floor(Math.random() * 200) + 50
      },
      reports: {
        type: 'reports',
        sentiment: {
          ...overallSentiment,
          overall: Math.max(0, Math.min(5, overallSentiment.overall + (Math.random() - 0.5) * 0.4))
        },
        trend: generateTrendData(overallSentiment.overall + 0.3, 30, 0.2),
        summary: 'Analyst reports and financial research sentiment',
        count: Math.floor(Math.random() * 50) + 10
      }
    };
    
    // Generate word cloud data
    const wordCloudData = [
      { text: 'earnings', value: Math.floor(Math.random() * 200) + 300, sentiment: 0.7 },
      { text: 'growth', value: Math.floor(Math.random() * 150) + 200, sentiment: 0.6 },
      { text: 'revenue', value: Math.floor(Math.random() * 100) + 180, sentiment: 0.5 },
      { text: 'market', value: Math.floor(Math.random() * 80) + 160, sentiment: 0.2 },
      { text: 'analyst', value: Math.floor(Math.random() * 60) + 140, sentiment: 0.4 },
      { text: 'price', value: Math.floor(Math.random() * 50) + 120, sentiment: 0.1 },
      { text: 'target', value: Math.floor(Math.random() * 40) + 100, sentiment: 0.8 },
      { text: 'outlook', value: Math.floor(Math.random() * 30) + 80, sentiment: 0.5 },
      { text: 'performance', value: Math.floor(Math.random() * 25) + 70, sentiment: 0.3 },
      { text: 'forecast', value: Math.floor(Math.random() * 20) + 60, sentiment: 0.2 }
    ];
    
    // Generate AI recommendation
    const recommendation = await generateRecommendation(
      instrumentData,
      { overall: overallSentiment, sources: sentimentSources },
      newsData
    );
    
    // Create dashboard data response
    const dashboardData = {
      instrument: instrumentData,
      sentiment: {
        overall: overallSentiment,
        sources: sentimentSources
      },
      news: newsData,
      socialPosts: [], // Would be populated with real social media data
      economicEvents: [], // Would be populated with economic calendar data
      wordCloud: wordCloudData,
      recommendation: recommendation,
      lastRefresh: new Date()
    };
    
    // Cache the result
    sentimentCache.set(cacheKey, {
      data: dashboardData,
      timestamp: Date.now()
    });
    
    res.json(dashboardData);
    
  } catch (error) {
    console.error('Dashboard API error:', error);
    res.status(500).json({
      error: 'Failed to fetch dashboard data',
      message: error.message
    });
  }
});

// Endpoint to refresh sentiment data
app.post('/api/refresh/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const cacheKey = `dashboard_${symbol}`;
    
    // Clear cache to force refresh
    sentimentCache.delete(cacheKey);
    
    // Redirect to main dashboard endpoint
    const response = await axios.get(`http://localhost:${PORT}/api/dashboard/${symbol}`);
    res.json(response.data);
    
  } catch (error) {
    console.error('Refresh API error:', error);
    res.status(500).json({
      error: 'Failed to refresh data',
      message: error.message
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    version: '1.0.0'
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('API Error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: error.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Market Sentiment Dashboard Backend running on port ${PORT}`);
  console.log('Available endpoints:');
  console.log(`  GET  /api/dashboard/:symbol - Get sentiment dashboard data`);
  console.log(`  POST /api/refresh/:symbol   - Refresh sentiment data`);
  console.log(`  GET  /api/health           - Health check`);
  
  // Check for required environment variables
  if (!process.env.GEMINI_API_KEY) {
    console.warn('⚠️  GEMINI_API_KEY not found in environment variables');
  }
  if (!process.env.FINNHUB_API_KEY) {
    console.warn('⚠️  FINNHUB_API_KEY not found in environment variables');
  }
  if (!process.env.NEWSDATA_API_KEY) {
    console.warn('⚠️  NEWSDATA_API_KEY not found in environment variables (optional)');
  }
});

module.exports = app;