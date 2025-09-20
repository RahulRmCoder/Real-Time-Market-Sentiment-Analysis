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
 * - Real-time backend integration with fallback to mock data
 * 
 * Props:
 * - initialData: Optional initial dashboard data
 * - apiEndpoints: Object containing API endpoint configurations
 * - onDataUpdate: Callback when dashboard data is updated
 * 
 * Integration Notes:
 * - Each component receives props for easy API integration
 * - Real API calls with automatic fallback to mock data on failure
 * - All API calls are implemented at this level, not in individual components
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
import { DashboardData, RefreshSettings, TimeRange, ThemeMode } from '../types/sentiment';
import { useToast } from '../hooks/use-toast';
import { fetchDashboardData as apiFetchDashboardData, checkBackendHealth } from '../services/api';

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
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const [autoRefresh, setAutoRefresh] = useState<RefreshSettings>({
    enabled: false,
    intervalMinutes: 30
  });
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'connecting' | 'disconnected'>('connecting');
  const [useApiData, setUseApiData] = useState(true);

  const { toast } = useToast();

  // API function with fallback to mock data
  const fetchDashboardData = useCallback(async (instrumentSymbol: string): Promise<DashboardData> => {
    if (!useApiData) {
      // Use mock data
      const { mockDashboardData, mockBearishData } = await import('../data/mockData');
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate loading
      
      if (instrumentSymbol === 'NFLX') {
        return {
          ...mockBearishData,
          instrument: {
            ...mockBearishData.instrument,
            symbol: instrumentSymbol,
            name: `${instrumentSymbol} Inc.`
          },
          lastRefresh: new Date()
        };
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
    }

    try {
      // Try to fetch from API
      const result = await apiFetchDashboardData(instrumentSymbol);
      setConnectionStatus('connected');
      return result;
    } catch (error) {
      console.error('API call failed, using fallback data:', error);
      setConnectionStatus('disconnected');
      
      // Fallback to mock data
      const { mockDashboardData, mockBearishData } = await import('../data/mockData');
      
      if (instrumentSymbol === 'NFLX') {
        return {
          ...mockBearishData,
          instrument: {
            ...mockBearishData.instrument,
            symbol: instrumentSymbol,
            name: `${instrumentSymbol} Inc.`
          },
          lastRefresh: new Date()
        };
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
    }
  }, [useApiData]);

  // Initial data load
  useEffect(() => {
    const loadInitialData = async () => {
      if (initialData) {
        setData(initialData);
        setIsLoading(false);
        return;
      }

      try {
        const defaultSymbol = 'AAPL';
        const dashboardData = await fetchDashboardData(defaultSymbol);
        setData(dashboardData);
        onDataUpdate?.(dashboardData);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load initial data';
        setError(errorMessage);
        
        toast({
          title: "Failed to load data",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, [initialData, fetchDashboardData, onDataUpdate, toast]);

  // Manual refresh function
  const handleRefresh = useCallback(async () => {
    if (isLoading || !data) return;
    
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
  }, [data, fetchDashboardData, onDataUpdate, toast, isLoading]);

  // Instrument change handler
  const handleInstrumentChange = useCallback(async (symbol: string) => {
    if (!data || symbol === data.instrument.symbol) return;
    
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
  }, [data, fetchDashboardData, onDataUpdate, toast]);

  // Theme toggle
  const handleThemeChange = useCallback((newTheme: ThemeMode) => {
    setTheme(newTheme);
    document.documentElement.classList.toggle('light', newTheme === 'light');
  }, []);

  // Check backend connection
  useEffect(() => {
    if (!useApiData) {
      setConnectionStatus('disconnected');
      return;
    }

    const checkConnection = async () => {
      try {
        await checkBackendHealth();
        setConnectionStatus('connected');
      } catch (error) {
        setConnectionStatus('disconnected');
      }
    };

    checkConnection();
    const interval = setInterval(checkConnection, 60000); // Check every minute
    
    return () => clearInterval(interval);
  }, [useApiData]);

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh.enabled || !data) return;

    const interval = setInterval(() => {
      handleRefresh();
    }, autoRefresh.intervalMinutes * 60 * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, handleRefresh, data]);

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

  // Show loading state
  if (isLoading && !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading sentiment dashboard...</p>
        </div>
      </div>
    );
  }

  // Show error state if no data could be loaded
  if (!data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md">
          <h2 className="text-xl font-semibold">Failed to Load Dashboard</h2>
          <p className="text-muted-foreground">{error || 'Unable to load dashboard data'}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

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
        connectionStatus={connectionStatus}
        useApiData={useApiData}
        onToggleApiData={setUseApiData}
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

          {/* Data Source Indicator */}
          {!useApiData && (
            <div className="financial-card p-4 border-orange-500/50 bg-orange-500/10">
              <p className="text-orange-700 dark:text-orange-300 text-sm">
                Currently using mock data for demonstration. Enable "Live API" in the navigation to use real market data.
              </p>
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
              Market Sentiment Dashboard • {useApiData ? 'Real-time Analysis' : 'Demo Mode'} • 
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