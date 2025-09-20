/**
 * TrendChart Component - Main sentiment trend visualization
 * 
 * Features:
 * - Multi-line chart comparing different sentiment sources
 * - Interactive tooltips with detailed data
 * - Time range selection (day, week, month, year)
 * - Source filtering toggles
 * - Responsive design with gradient fills
 * - Export functionality for chart data
 * 
 * Props:
 * - data: Object containing trend data for each source
 * - timeRange: Selected time range for data display
 * - onTimeRangeChange: Callback for time range selection
 * - height: Optional chart height
 * - showSources: Object indicating which sources to display
 * - onSourceToggle: Callback for source visibility toggle
 * 
 * Data Format Expected:
 * {
 *   news: TrendPoint[],
 *   social: TrendPoint[],
 *   economic: TrendPoint[],
 *   reports: TrendPoint[]
 * }
 */

import React, { useState } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  ReferenceLine
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Download, Calendar } from 'lucide-react';
import { TrendPoint, TimeRange } from '@/types/sentiment';

interface TrendChartProps {
  data: {
    news: TrendPoint[];
    social: TrendPoint[];
    economic: TrendPoint[];
    reports: TrendPoint[];
  };
  timeRange: TimeRange;
  onTimeRangeChange: (range: TimeRange) => void;
  height?: number;
  className?: string;
}

const sourceConfig = {
  news: { color: '#3b82f6', name: 'News' },
  social: { color: '#8b5cf6', name: 'Social Media' },
  economic: { color: '#f59e0b', name: 'Economic Events' },
  reports: { color: '#10b981', name: 'Financial Reports' }
};

const timeRangeOptions: { value: TimeRange; label: string }[] = [
  { value: 'day', label: '24H' },
  { value: 'week', label: '7D' },
  { value: 'month', label: '30D' },
  { value: 'quarter', label: '3M' },
  { value: 'year', label: '1Y' }
];

// Custom tooltip component
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null;

  const date = new Date(label);
  const formattedDate = date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="financial-card p-3 shadow-lg border">
      <p className="text-sm font-medium mb-2">{formattedDate}</p>
      <div className="space-y-1">
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center justify-between space-x-4">
            <div className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-sm">{entry.name}</span>
            </div>
            <span className="text-sm font-medium data-point">
              {entry.value.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrendChart({ 
  data, 
  timeRange, 
  onTimeRangeChange, 
  height = 400,
  className = ''
}: TrendChartProps) {
  const [visibleSources, setVisibleSources] = useState({
    news: true,
    social: true,
    economic: true,
    reports: true
  });

  // Combine all trend data into a single array for the chart
  const combineData = () => {
    const allTimestamps = new Set<number>();
    
    // Collect all unique timestamps
    Object.values(data).forEach(sourceData => {
      sourceData.forEach(point => {
        allTimestamps.add(point.timestamp.getTime());
      });
    });
    
    // Create combined data points
    const combinedData = Array.from(allTimestamps)
      .sort((a, b) => a - b)
      .map(timestamp => {
        const point: any = { timestamp };
        
        Object.entries(data).forEach(([source, sourceData]) => {
          const dataPoint = sourceData.find(p => p.timestamp.getTime() === timestamp);
          point[source] = dataPoint ? dataPoint.sentiment : null;
        });
        
        return point;
      });
    
    return combinedData;
  };

  const chartData = combineData();

  const toggleSource = (source: keyof typeof visibleSources) => {
    setVisibleSources(prev => ({
      ...prev,
      [source]: !prev[source]
    }));
  };

  const exportData = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "timestamp,news,social,economic,reports\n" +
      chartData.map(row => 
        `${new Date(row.timestamp).toISOString()},${row.news || ''},${row.social || ''},${row.economic || ''},${row.reports || ''}`
      ).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sentiment_trends_${timeRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatXAxisTick = (tickItem: any) => {
    const date = new Date(tickItem);
    
    switch (timeRange) {
      case 'day':
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      case 'week':
        return date.toLocaleDateString([], { weekday: 'short' });
      case 'month':
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      default:
        return date.toLocaleDateString([], { month: 'short' });
    }
  };

  return (
    <div className={`financial-card p-6 ${className}`}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Sentiment Trends</h3>
            <p className="text-sm text-muted-foreground">
              Track sentiment changes over time across different sources
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Time Range Selector */}
            <div className="flex items-center space-x-1">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              {timeRangeOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={timeRange === option.value ? "default" : "ghost"}
                  size="sm"
                  onClick={() => onTimeRangeChange(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
            
            {/* Export Button */}
            <Button variant="outline" size="sm" onClick={exportData}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Source Toggles */}
        <div className="flex flex-wrap items-center gap-4">
          {Object.entries(sourceConfig).map(([source, config]) => (
            <div key={source} className="flex items-center space-x-2">
              <Switch
                checked={visibleSources[source as keyof typeof visibleSources]}
                onCheckedChange={() => toggleSource(source as keyof typeof visibleSources)}
              />
              <div className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: config.color }}
                />
                <span className="text-sm font-medium">{config.name}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="timestamp"
                tickFormatter={formatXAxisTick}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                domain={[0, 5]}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* Reference lines for sentiment levels */}
              <ReferenceLine y={2.5} stroke="hsl(var(--muted-foreground))" strokeDasharray="2 2" />
              <ReferenceLine y={3.5} stroke="hsl(var(--muted-foreground))" strokeDasharray="2 2" />
              
              {/* Sentiment lines */}
              {Object.entries(sourceConfig).map(([source, config]) => (
                visibleSources[source as keyof typeof visibleSources] && (
                  <Line
                    key={source}
                    type="monotone"
                    dataKey={source}
                    stroke={config.color}
                    strokeWidth={2}
                    dot={{ fill: config.color, strokeWidth: 2, r: 3 }}
                    activeDot={{ r: 5, stroke: config.color, strokeWidth: 2 }}
                    connectNulls={false}
                    name={config.name}
                  />
                )
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Legend with current values */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(sourceConfig).map(([source, config]) => {
            const latestData = data[source as keyof typeof data];
            const latestValue = latestData.length > 0 ? latestData[latestData.length - 1].sentiment : 0;
            const prevValue = latestData.length > 1 ? latestData[latestData.length - 2].sentiment : latestValue;
            const change = latestValue - prevValue;
            
            return (
              <div key={source} className="text-center space-y-1">
                <div className="flex items-center justify-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: config.color }}
                  />
                  <span className="text-sm font-medium">{config.name}</span>
                </div>
                <div className="text-lg font-bold data-point">{latestValue.toFixed(2)}</div>
                <Badge 
                  variant={change >= 0 ? "default" : "destructive"}
                  className="text-xs"
                >
                  {change >= 0 ? '+' : ''}{change.toFixed(2)}
                </Badge>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}