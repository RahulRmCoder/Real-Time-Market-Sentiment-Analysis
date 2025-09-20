/**
 * Index Page - Main entry point for Market Sentiment Dashboard
 * 
 * This page initializes the dashboard with mock data and provides
 * integration points for real API endpoints.
 * 
 * For production deployment:
 * 1. Replace mockData with real API endpoints
 * 2. Implement authentication if required
 * 3. Add error boundaries and monitoring
 * 4. Configure analytics tracking
 */

import { Dashboard } from '../components/Dashboard';

const Index = () => {
  // Example API endpoints configuration for production
  const apiEndpoints = {
    // fetchInstrumentData: '/api/instruments/{symbol}',
    // fetchSentimentData: '/api/sentiment/{symbol}',
    // fetchNewsData: '/api/news/{symbol}',
    // fetchSocialData: '/api/social/{symbol}',
    // fetchEconomicData: '/api/economic-events'
  };

  const handleDataUpdate = (data: any) => {
    // Handle data updates for analytics, caching, etc.
    console.log('Dashboard data updated:', data);
  };

  return (
    <Dashboard 
      apiEndpoints={apiEndpoints}
      onDataUpdate={handleDataUpdate}
    />
  );
};

export default Index;
