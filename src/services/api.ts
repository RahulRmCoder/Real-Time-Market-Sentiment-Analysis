/**
 * API Service for Market Sentiment Dashboard
 * Handles all communication with the Express.js backend
 */

import { DashboardData } from '../types/sentiment';

export const API_CONFIG = {
  BASE_URL: 'http://localhost:3001/api',
  ENDPOINTS: {
    DASHBOARD: '/dashboard',
    REFRESH: '/refresh',
    HEALTH: '/health'
  }
};

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Fetch dashboard data for a specific instrument
 */
export async function fetchDashboardData(symbol: string): Promise<DashboardData> {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DASHBOARD}/${symbol}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Transform API response dates from strings to Date objects
    return {
      ...data,
      lastRefresh: new Date(data.lastRefresh),
      sentiment: {
        ...data.sentiment,
        overall: {
          ...data.sentiment.overall,
          lastUpdated: new Date(data.sentiment.overall.lastUpdated)
        },
        sources: Object.fromEntries(
          Object.entries(data.sentiment.sources).map(([key, source]: [string, any]) => [
            key,
            {
              ...source,
              sentiment: {
                ...source.sentiment,
                lastUpdated: new Date(source.sentiment.lastUpdated)
              },
              trend: source.trend.map((point: any) => ({
                ...point,
                timestamp: new Date(point.timestamp)
              }))
            }
          ])
        )
      },
      news: data.news.map((item: any) => ({
        ...item,
        publishedAt: new Date(item.publishedAt)
      })),
      socialPosts: data.socialPosts?.map((item: any) => ({
        ...item,
        publishedAt: new Date(item.publishedAt)
      })) || [],
      economicEvents: data.economicEvents?.map((item: any) => ({
        ...item,
        date: new Date(item.date)
      })) || [],
      recommendation: {
        ...data.recommendation,
        generatedAt: new Date(data.recommendation.generatedAt)
      }
    };
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error);
    throw error;
  }
}

/**
 * Refresh dashboard data for a specific instrument
 */
export async function refreshDashboardData(symbol: string): Promise<DashboardData> {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.REFRESH}/${symbol}`, {
      method: 'POST'
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return fetchDashboardData(symbol); // Re-fetch to ensure consistent data format
  } catch (error) {
    console.error('Failed to refresh dashboard data:', error);
    throw error;
  }
}

/**
 * Check backend health status
 */
export async function checkBackendHealth(): Promise<{ status: string; timestamp: Date }> {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.HEALTH}`);
    
    if (!response.ok) {
      throw new Error(`Backend health check failed: ${response.status}`);
    }
    
    const data = await response.json();
    return {
      ...data,
      timestamp: new Date(data.timestamp)
    };
  } catch (error) {
    console.error('Backend health check failed:', error);
    throw error;
  }
}