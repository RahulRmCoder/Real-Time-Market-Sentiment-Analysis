/**
 * WordCloud Component - Visual representation of keyword frequency and sentiment
 * 
 * Features:
 * - Color-coded words based on sentiment (red/yellow/green)
 * - Size-based frequency representation
 * - Interactive hover effects with detailed information
 * - Responsive layout that adapts to container size
 * - Filter options for sentiment categories
 * 
 * Props:
 * - words: Array of WordCloudItem objects
 * - maxWords: Maximum number of words to display
 * - onWordClick: Callback when user clicks on a word
 * - className: Additional CSS classes
 * 
 * Data Format Expected:
 * [
 *   {
 *     text: string,
 *     value: number (frequency),
 *     sentiment: number (-1 to 1)
 *   }
 * ]
 * 
 * Note: This is a simplified word cloud implementation.
 * For production, consider using libraries like react-wordcloud or d3-cloud
 */

import React, { useState, useMemo } from 'react';
import { Filter, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { WordCloudItem } from '@/types/sentiment';

interface WordCloudProps {
  words: WordCloudItem[];
  maxWords?: number;
  onWordClick?: (word: WordCloudItem) => void;
  className?: string;
}

type SentimentFilter = 'all' | 'positive' | 'neutral' | 'negative';

export function WordCloud({ 
  words, 
  maxWords = 50, 
  onWordClick,
  className = '' 
}: WordCloudProps) {
  const [sentimentFilter, setSentimentFilter] = useState<SentimentFilter>('all');

  // Filter and sort words
  const processedWords = useMemo(() => {
    let filtered = [...words];

    // Apply sentiment filter
    if (sentimentFilter !== 'all') {
      filtered = filtered.filter(word => {
        if (sentimentFilter === 'positive') return word.sentiment > 0.1;
        if (sentimentFilter === 'negative') return word.sentiment < -0.1;
        return Math.abs(word.sentiment) <= 0.1; // neutral
      });
    }

    // Sort by frequency and limit
    return filtered
      .sort((a, b) => b.value - a.value)
      .slice(0, maxWords);
  }, [words, sentimentFilter, maxWords]);

  // Calculate word styles
  const getWordStyle = (word: WordCloudItem) => {
    const maxValue = Math.max(...processedWords.map(w => w.value));
    const minValue = Math.min(...processedWords.map(w => w.value));
    
    // Calculate font size (16px to 48px)
    const sizeRatio = (word.value - minValue) / (maxValue - minValue);
    const fontSize = 16 + (sizeRatio * 32);
    
    // Determine sentiment color
    let sentimentClass = 'text-muted-foreground';
    if (word.sentiment > 0.1) sentimentClass = 'text-sentiment-positive';
    else if (word.sentiment < -0.1) sentimentClass = 'text-sentiment-negative';
    else sentimentClass = 'text-sentiment-neutral';
    
    return {
      fontSize: `${fontSize}px`,
      className: sentimentClass
    };
  };

  const getSentimentCategory = (sentiment: number) => {
    if (sentiment > 0.1) return 'positive';
    if (sentiment < -0.1) return 'negative';
    return 'neutral';
  };

  const filterOptions = [
    { value: 'all' as const, label: 'All Words', count: words.length },
    { 
      value: 'positive' as const, 
      label: 'Positive', 
      count: words.filter(w => w.sentiment > 0.1).length 
    },
    { 
      value: 'neutral' as const, 
      label: 'Neutral', 
      count: words.filter(w => Math.abs(w.sentiment) <= 0.1).length 
    },
    { 
      value: 'negative' as const, 
      label: 'Negative', 
      count: words.filter(w => w.sentiment < -0.1).length 
    }
  ];

  return (
    <div className={`financial-card p-6 ${className}`}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Word Cloud</h3>
            <p className="text-sm text-muted-foreground">
              Most frequently mentioned terms colored by sentiment
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Hash className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {processedWords.length} words
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Filter by sentiment:</span>
          {filterOptions.map((option) => (
            <Button
              key={option.value}
              variant={sentimentFilter === option.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSentimentFilter(option.value)}
            >
              {option.label} ({option.count})
            </Button>
          ))}
        </div>

        {/* Word Cloud Display */}
        <div className="min-h-[300px] flex flex-wrap items-center justify-center gap-2 p-4 bg-muted/20 rounded-lg">
          <TooltipProvider>
            {processedWords.map((word, index) => {
              const style = getWordStyle(word);
              const category = getSentimentCategory(word.sentiment);
              
              return (
                <Tooltip key={`${word.text}-${index}`}>
                  <TooltipTrigger asChild>
                    <button
                      className={`
                        font-semibold transition-all duration-200 hover:scale-110 hover:opacity-80
                        cursor-pointer select-none ${style.className}
                      `}
                      style={{ fontSize: style.fontSize }}
                      onClick={() => onWordClick?.(word)}
                    >
                      {word.text}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{word.text}</span>
                        <Badge 
                          variant="outline" 
                          className={`sentiment-${category} border-0`}
                        >
                          {category}
                        </Badge>
                      </div>
                      <div className="text-xs space-y-1">
                        <div>Frequency: {word.value} mentions</div>
                        <div>Sentiment Score: {word.sentiment.toFixed(2)}</div>
                      </div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </TooltipProvider>
          
          {processedWords.length === 0 && (
            <div className="text-center text-muted-foreground py-12">
              <Hash className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No words found for the selected sentiment filter</p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-2"
                onClick={() => setSentimentFilter('all')}
              >
                Reset Filter
              </Button>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-sentiment-positive" />
            <span>Positive Sentiment</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-sentiment-neutral" />
            <span>Neutral Sentiment</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-sentiment-negative" />
            <span>Negative Sentiment</span>
          </div>
        </div>

        {/* Instructions */}
        <div className="text-center text-xs text-muted-foreground">
          Click on any word to see related articles and posts. Word size indicates frequency.
        </div>
      </div>
    </div>
  );
}