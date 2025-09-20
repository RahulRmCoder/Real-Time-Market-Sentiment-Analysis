/**
 * NewsFeed Component - Display and filter news articles with sentiment analysis
 * 
 * Features:
 * - Expandable/collapsible news article cards
 * - Sentiment badges and category filtering
 * - Source credibility indicators
 * - Relevance scoring display
 * - Infinite scroll or pagination
 * - Search and filter capabilities
 * - External link integration
 * 
 * Props:
 * - articles: Array of NewsItem objects
 * - maxArticles: Maximum number of articles to show initially
 * - onArticleClick: Callback when user clicks on article
 * - showFilters: Whether to show filter controls
 * - compact: Whether to use compact view
 * 
 * Data Format Expected:
 * [
 *   {
 *     id: string,
 *     headline: string,
 *     source: string,
 *     publishedAt: Date,
 *     summary: string,
 *     sentiment: number (-1 to 1),
 *     category: string,
 *     relevanceScore: number (0-1)
 *   }
 * ]
 */

import React, { useState, useMemo } from 'react';
import { 
  ExternalLink, 
  Search, 
  Filter, 
  Clock, 
  TrendingUp, 
  TrendingDown,
  Minus,
  Star,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { NewsItem } from '@/types/sentiment';

interface NewsFeedProps {
  articles: NewsItem[];
  maxArticles?: number;
  onArticleClick?: (article: NewsItem) => void;
  showFilters?: boolean;
  compact?: boolean;
  className?: string;
}

type SortBy = 'recent' | 'relevance' | 'sentiment';
type CategoryFilter = 'all' | 'earnings' | 'merger' | 'regulatory' | 'general' | 'economic';
type SentimentFilter = 'all' | 'positive' | 'neutral' | 'negative';

const categoryLabels = {
  all: 'All Categories',
  earnings: 'Earnings',
  merger: 'M&A',
  regulatory: 'Regulatory',
  general: 'General',
  economic: 'Economic'
};

export function NewsFeed({ 
  articles, 
  maxArticles = 10,
  onArticleClick,
  showFilters = true,
  compact = false,
  className = ''
}: NewsFeedProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('recent');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [sentimentFilter, setSentimentFilter] = useState<SentimentFilter>('all');
  const [expandedArticles, setExpandedArticles] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);

  // Filter and sort articles
  const processedArticles = useMemo(() => {
    let filtered = [...articles];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(article =>
        article.headline.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.source.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(article => article.category === categoryFilter);
    }

    // Apply sentiment filter
    if (sentimentFilter !== 'all') {
      filtered = filtered.filter(article => {
        if (sentimentFilter === 'positive') return article.sentiment > 0.1;
        if (sentimentFilter === 'negative') return article.sentiment < -0.1;
        return Math.abs(article.sentiment) <= 0.1; // neutral
      });
    }

    // Sort articles
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        case 'relevance':
          return b.relevanceScore - a.relevanceScore;
        case 'sentiment':
          return Math.abs(b.sentiment) - Math.abs(a.sentiment);
        default:
          return 0;
      }
    });

    return showAll ? filtered : filtered.slice(0, maxArticles);
  }, [articles, searchQuery, sortBy, categoryFilter, sentimentFilter, showAll, maxArticles]);

  const getSentimentIcon = (sentiment: number) => {
    if (sentiment > 0.1) return TrendingUp;
    if (sentiment < -0.1) return TrendingDown;
    return Minus;
  };

  const getSentimentCategory = (sentiment: number) => {
    if (sentiment > 0.1) return 'positive';
    if (sentiment < -0.1) return 'negative';
    return 'neutral';
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const toggleExpanded = (articleId: string) => {
    setExpandedArticles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(articleId)) {
        newSet.delete(articleId);
      } else {
        newSet.add(articleId);
      }
      return newSet;
    });
  };

  function ArticleCard({ article }: { article: NewsItem }) {
    const SentimentIcon = getSentimentIcon(article.sentiment);
    const sentimentCategory = getSentimentCategory(article.sentiment);
    const isExpanded = expandedArticles.has(article.id);

    return (
      <div className="financial-card p-4 hover:shadow-md transition-all duration-200">
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h4 className="font-medium line-clamp-2 text-sm md:text-base">
                {article.headline}
              </h4>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-xs text-muted-foreground">{article.source}</span>
                <span className="text-xs text-muted-foreground">•</span>
                <div className="flex items-center space-x-1">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {formatTimeAgo(article.publishedAt)}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 flex-shrink-0">
              <SentimentIcon className={`h-4 w-4 text-sentiment-${sentimentCategory}`} />
              <Badge 
                variant="outline" 
                className={`sentiment-${sentimentCategory} border-0 text-xs`}
              >
                {article.sentiment.toFixed(2)}
              </Badge>
            </div>
          </div>

          {/* Badges */}
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="text-xs capitalize">
              {article.category}
            </Badge>
            {article.relevanceScore > 0.8 && (
              <Badge variant="outline" className="text-xs">
                <Star className="h-3 w-3 mr-1" />
                High Relevance
              </Badge>
            )}
          </div>

          {/* Summary (expandable) */}
          <div className="space-y-2">
            <p className={`text-sm text-muted-foreground ${!isExpanded && !compact ? 'line-clamp-2' : ''}`}>
              {article.summary}
            </p>
            
            {!compact && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleExpanded(article.id)}
                className="h-auto p-0 text-xs"
              >
                <div className="flex items-center space-x-1">
                  {isExpanded ? (
                    <>
                      <ChevronUp className="h-3 w-3" />
                      <span>Show less</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3 w-3" />
                      <span>Read more</span>
                    </>
                  )}
                </div>
              </Button>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <span className="text-xs text-muted-foreground">Relevance:</span>
              <div className="w-12 h-1 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${article.relevanceScore * 100}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground">
                {(article.relevanceScore * 100).toFixed(0)}%
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onArticleClick?.(article)}
                className="text-xs"
              >
                View Details
              </Button>
              {article.url && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(article.url, '_blank')}
                  className="text-xs"
                >
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Source
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`financial-card p-6 ${className}`}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">News Feed</h3>
            <p className="text-sm text-muted-foreground">
              Latest news articles with sentiment analysis
            </p>
          </div>
          
          <Badge variant="outline">
            {processedArticles.length} articles
          </Badge>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search headlines, sources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Filter Controls */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Filters:</span>
              </div>
              
              <Select value={sortBy} onValueChange={(value: SortBy) => setSortBy(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Most Recent</SelectItem>
                  <SelectItem value="relevance">Most Relevant</SelectItem>
                  <SelectItem value="sentiment">By Sentiment</SelectItem>
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={(value: CategoryFilter) => setCategoryFilter(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sentimentFilter} onValueChange={(value: SentimentFilter) => setSentimentFilter(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sentiment</SelectItem>
                  <SelectItem value="positive">Positive</SelectItem>
                  <SelectItem value="neutral">Neutral</SelectItem>
                  <SelectItem value="negative">Negative</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Articles */}
        <div className="space-y-4">
          {processedArticles.length > 0 ? (
            processedArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No articles found matching your criteria</p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-2"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                  setSentimentFilter('all');
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>

        {/* Load More */}
        {!showAll && articles.length > maxArticles && processedArticles.length === maxArticles && (
          <div className="text-center">
            <Button 
              variant="outline" 
              onClick={() => setShowAll(true)}
            >
              Show All Articles ({articles.length - maxArticles} more)
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}