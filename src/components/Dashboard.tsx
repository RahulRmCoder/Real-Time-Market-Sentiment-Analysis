/**
 * Main Dashboard Component - Orchestrates all sentiment analysis widgets
 * 
 * Features:
 * - Responsive grid layout for all dashboard components
 * - State management for instrument selection and data refresh
 * - Theme switching (light/dark mode)
 * - Auto-refresh functionality with configurable intervals
 * - Error handling and loading states
 * - Integration points for REST API calls
 * 
 * Props:
 * - initialData: Optional initial dashboard data
 * - apiEndpoints: Object containing API endpoint configurations
 * - onDataUpdate: Callback when dashboard data is updated
 * 
 * Integration Notes:
 * - Each component receives props for easy API integration
 * - Mock data is used when no real API endpoints are provided
 * - All API calls should be implemented at this level, not in individual components
 * - Components are designed to be easily extractable as micro-frontends
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Navigation } from './Navigation';
import { SentimentGauge } from './SentimentGauge';
import { SentimentCards } from './SentimentCards';
import { TrendChart } from './TrendChart';
import { WordCloud } from './WordCloud';
import { NewsFeed } from './NewsFeed';
import { RecommendationWidget } from './RecommendationWidget';
import { mockDashboardData, mockBearishData } from '../data/mockData';
import { DashboardData, RefreshSettings, TimeRange, ThemeMode } from '../types/sentiment';
import { useToast } from '../hooks/use-toast';

interface DashboardProps {
  initialData?: DashboardData;
  apiEndpoints?: {
    fetchInstrumentData?: string;
    fetchSentimentData?: string;
    fetchNewsData?: string;
    fetchSocialData?: string;
    fetchEconomicData?: string;
  };
  onDataUpdate?: (data: DashboardData) => void;
}

export function Dashboard({ 
  initialData, 
  apiEndpoints,
  onDataUpdate 
}: DashboardProps) {
  // State management
  const [data, setData] = useState<DashboardData>(initialData || mockDashboardData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const [autoRefresh, setAutoRefresh] = useState<RefreshSettings>({
    enabled: false,
    intervalMinutes: 30
  });

  const { toast } = useToast();

  // Mock API function - replace with real API calls
  const fetchDashboardData = useCallback(async (instrumentSymbol: string): Promise<DashboardData> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Return mock data based on symbol for demonstration
    if (instrumentSymbol === 'NFLX') {
      return mockBearishData;
    }
    
    return {
      ...mockDashboardData,
      instrument: {
        ...mockDashboardData.instrument,
        symbol: instrumentSymbol,
        name: `${instrumentSymbol} Inc.`
      },
      lastRefresh: new Date()
    };
  }, []);

  // Manual refresh function
  const handleRefresh = useCallback(async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const newData = await fetchDashboardData(data.instrument.symbol);
      setData(newData);
      onDataUpdate?.(newData);
      
      toast({
        title: "Data refreshed",
        description: "Latest sentiment data has been loaded successfully.",
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refresh data';
      setError(errorMessage);
      
      toast({
        title: "Refresh failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [data.instrument.symbol, fetchDashboardData, onDataUpdate, toast, isLoading]);

  // Instrument change handler
  const handleInstrumentChange = useCallback(async (symbol: string) => {
    if (symbol === data.instrument.symbol) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const newData = await fetchDashboardData(symbol);
      setData(newData);
      onDataUpdate?.(newData);
      
      toast({
        title: "Instrument changed",
        description: `Now showing sentiment data for ${symbol}`,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load instrument data';
      setError(errorMessage);
      
      toast({
        title: "Failed to change instrument",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [data.instrument.symbol, fetchDashboardData, onDataUpdate, toast]);

  // Theme toggle
  const handleThemeChange = useCallback((newTheme: ThemeMode) => {
    setTheme(newTheme);
    document.documentElement.classList.toggle('light', newTheme === 'light');
  }, []);

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh.enabled) return;

    const interval = setInterval(() => {
      handleRefresh();
    }, autoRefresh.intervalMinutes * 60 * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, handleRefresh]);

  // Initialize theme
  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  // Source detail handlers (for future modals/details views)
  const handleSourceClick = useCallback((sourceType: string) => {
    toast({
      title: `${sourceType.charAt(0).toUpperCase() + sourceType.slice(1)} Details`,
      description: "Detailed view coming soon...",
    });
  }, [toast]);

  const handleArticleClick = useCallback((article: any) => {
    toast({
      title: "Article Details",
      description: `Showing details for: ${article.headline}`,
    });
  }, [toast]);

  const handleWordClick = useCallback((word: any) => {
    toast({
      title: "Word Analysis",
      description: `Showing related content for: ${word.text}`,
    });
  }, [toast]);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <Navigation
        currentInstrument={data.instrument}
        onInstrumentChange={handleInstrumentChange}
        onRefresh={handleRefresh}
        autoRefresh={autoRefresh}
        onAutoRefreshChange={setAutoRefresh}
        theme={theme}
        onThemeChange={handleThemeChange}
        lastUpdate={data.lastRefresh}
        isRefreshing={isLoading}
      />

      {/* Main Content */}
      <main className="container mx-auto px-4 lg:px-6 py-6">
        <div className="space-y-6">
          {/* Error State */}
          {error && (
            <div className="financial-card p-4 border-destructive/50 bg-destructive/10">
              <p className="text-destructive text-sm">{error}</p>
            </div>
          )}

          {/* Top Section - Sentiment Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Overall Sentiment Gauge */}
            <div className="lg:col-span-1">
              <SentimentGauge 
                sentiment={data.sentiment.overall}
                size="lg"
                showBreakdown={true}
              />
            </div>

            {/* Recommendation Widget */}
            <div className="lg:col-span-2">
              <RecommendationWidget
                recommendation={data.recommendation}
                currentPrice={data.instrument.price}
                showDetails={false}
              />
            </div>
          </div>

          {/* Sentiment Source Cards */}
          <SentimentCards
            sources={data.sentiment.sources}
            onSourceClick={handleSourceClick}
          />

          {/* Main Charts Section */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Trend Chart */}
            <div className="xl:col-span-2">
              <TrendChart
                data={{
                  news: data.sentiment.sources.news.trend,
                  social: data.sentiment.sources.social.trend,
                  economic: data.sentiment.sources.economic.trend,
                  reports: data.sentiment.sources.reports.trend
                }}
                timeRange={timeRange}
                onTimeRangeChange={setTimeRange}
                height={400}
              />
            </div>

            {/* Word Cloud */}
            <div className="xl:col-span-1">
              <WordCloud
                words={data.wordCloud}
                maxWords={40}
                onWordClick={handleWordClick}
              />
            </div>
          </div>

          {/* News Feed */}
          <NewsFeed
            articles={data.news}
            maxArticles={8}
            onArticleClick={handleArticleClick}
            showFilters={true}
            compact={false}
          />

          {/* Footer Info */}
          <div className="text-center py-8 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Market Sentiment Dashboard • Real-time Analysis • 
              Last updated: {data.lastRefresh.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Data sources include financial news, social media, economic reports, and analyst recommendations.
              This information is for research purposes only and should not be considered as investment advice.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}