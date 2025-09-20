/**
 * Navigation Component - Top navigation bar with search and controls
 * 
 * Features:
 * - Company logo and dashboard title
 * - Instrument search with autocomplete suggestions
 * - Theme toggle (light/dark mode)
 * - Refresh controls
 * - Last update timestamp
 * - Connection status indicator
 * - API/Mock data toggle
 * 
 * Props:
 * - currentInstrument: Currently selected instrument data
 * - onInstrumentChange: Callback when user selects different instrument
 * - onRefresh: Manual refresh trigger
 * - autoRefresh: Auto-refresh settings
 * - onAutoRefreshChange: Auto-refresh settings update callback
 * - connectionStatus: Backend connection status
 * - useApiData: Whether to use API or mock data
 * - onToggleApiData: Toggle between API and mock data
 */

import React, { useState } from 'react';
import { Search, RefreshCw, Sun, Moon, TrendingUp, Settings, Wifi, WifiOff, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Instrument, RefreshSettings, ThemeMode } from '@/types/sentiment';

interface NavigationProps {
  currentInstrument: Instrument;
  onInstrumentChange: (symbol: string) => void;
  onRefresh: () => void;
  autoRefresh: RefreshSettings;
  onAutoRefreshChange: (settings: RefreshSettings) => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  lastUpdate: Date;
  isRefreshing?: boolean;
  connectionStatus?: 'connected' | 'connecting' | 'disconnected';
  useApiData?: boolean;
  onToggleApiData?: (enabled: boolean) => void;
}

// Mock instrument suggestions for autocomplete
const mockSuggestions = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'MSFT', name: 'Microsoft Corporation' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.' },
  { symbol: 'TSLA', name: 'Tesla Inc.' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.' },
  { symbol: 'META', name: 'Meta Platforms Inc.' },
  { symbol: 'NFLX', name: 'Netflix Inc.' },
  { symbol: 'PYPL', name: 'PayPal Holdings Inc.' },
  { symbol: 'ADBE', name: 'Adobe Inc.' },
  { symbol: 'CRM', name: 'Salesforce Inc.' },
  { symbol: 'INTC', name: 'Intel Corporation' },
  { symbol: 'AMD', name: 'Advanced Micro Devices Inc.' },
  { symbol: 'ORCL', name: 'Oracle Corporation' },
  { symbol: 'IBM', name: 'International Business Machines' }
];

export function Navigation({
  currentInstrument,
  onInstrumentChange,
  onRefresh,
  autoRefresh,
  onAutoRefreshChange,
  theme,
  onThemeChange,
  lastUpdate,
  isRefreshing = false,
  connectionStatus = 'disconnected',
  useApiData = true,
  onToggleApiData
}: NavigationProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredSuggestions = mockSuggestions.filter(
    item => 
      item.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleInstrumentSelect = (symbol: string) => {
    onInstrumentChange(symbol);
    setSearchQuery('');
    setShowSuggestions(false);
  };

  const formatLastUpdate = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-500';
      case 'connecting': return 'text-yellow-500';
      case 'disconnected': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  const getConnectionStatusText = () => {
    if (!useApiData) return 'Demo Mode';
    switch (connectionStatus) {
      case 'connected': return 'Live Data';
      case 'connecting': return 'Connecting...';
      case 'disconnected': return 'Offline';
      default: return 'Unknown';
    }
  };

  return (
    <TooltipProvider>
      <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="flex h-16 items-center justify-between">
            {/* Logo and Title */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary-glow">
                  <TrendingUp className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold">Market Sentiment</h1>
                  <p className="text-xs text-muted-foreground">Real-time Analysis Dashboard</p>
                </div>
              </div>
            </div>

            {/* Search and Current Instrument */}
            <div className="flex items-center space-x-6">
              {/* Instrument Search */}
              <div className="relative">
                <div className="flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search instruments..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    className="w-64"
                  />
                </div>
                
                {/* Search Suggestions */}
                {showSuggestions && (searchQuery || true) && (
                  <div className="absolute top-full mt-1 w-full rounded-lg border border-border bg-popover shadow-lg z-50">
                    {filteredSuggestions.slice(0, 8).map((item) => (
                      <button
                        key={item.symbol}
                        onClick={() => handleInstrumentSelect(item.symbol)}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-accent first:rounded-t-lg last:rounded-b-lg transition-colors"
                      >
                        <div className="font-medium">{item.symbol}</div>
                        <div className="text-xs text-muted-foreground">{item.name}</div>
                      </button>
                    ))}
                    {filteredSuggestions.length === 0 && searchQuery && (
                      <div className="px-3 py-2 text-sm text-muted-foreground">
                        No instruments found
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Current Instrument Display */}
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold">{currentInstrument.symbol}</span>
                    <Badge 
                      variant={currentInstrument.change >= 0 ? "default" : "destructive"}
                      className="data-point"
                    >
                      {currentInstrument.change >= 0 ? '+' : ''}{currentInstrument.changePercent.toFixed(2)}%
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">${currentInstrument.price.toFixed(2)}</div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center space-x-2">
                {/* Data Source Toggle */}
                {onToggleApiData && (
                  <div className="flex items-center space-x-2 border-r border-border pr-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-muted-foreground">Mock</span>
                          <Switch
                            checked={useApiData}
                            onCheckedChange={onToggleApiData}
                            
                          />
                          <span className="text-xs text-muted-foreground">Live</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Switch between mock data and live API data</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                )}

                {/* Auto-refresh Settings */}
                <div className="flex items-center space-x-2 border-r border-border pr-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Switch
                        checked={autoRefresh.enabled}
                        onCheckedChange={(enabled) =>
                          onAutoRefreshChange({ ...autoRefresh, enabled })
                        }
              
                      />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Enable auto-refresh</p>
                    </TooltipContent>
                  </Tooltip>
                  <Select
                    value={autoRefresh.intervalMinutes.toString()}
                    onValueChange={(value) =>
                      onAutoRefreshChange({
                        ...autoRefresh,
                        intervalMinutes: parseInt(value)
                      })
                    }
                  >
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5m</SelectItem>
                      <SelectItem value="15">15m</SelectItem>
                      <SelectItem value="30">30m</SelectItem>
                      <SelectItem value="60">1h</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Manual Refresh */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onRefresh}
                      disabled={isRefreshing}
                      className="relative"
                    >
                      <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Refresh data now</p>
                  </TooltipContent>
                </Tooltip>

                {/* Theme Toggle */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
                    >
                      {theme === 'dark' ? (
                        <Sun className="h-4 w-4" />
                      ) : (
                        <Moon className="h-4 w-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Toggle {theme === 'dark' ? 'light' : 'dark'} mode</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              {/* Status and Last Update */}
              <div className="flex items-center space-x-4">
                {/* Connection Status */}
                <div className="flex items-center space-x-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center space-x-2">
                        {useApiData ? (
                          connectionStatus === 'connected' ? (
                            <Wifi className={`h-4 w-4 ${getConnectionStatusColor()}`} />
                          ) : (
                            <WifiOff className={`h-4 w-4 ${getConnectionStatusColor()}`} />
                          )
                        ) : (
                          <Database className="h-4 w-4 text-orange-500" />
                        )}
                        <span className={`text-xs font-medium ${getConnectionStatusColor()}`}>
                          {getConnectionStatusText()}
                        </span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        {useApiData 
                          ? `Backend API ${connectionStatus}` 
                          : 'Using mock data for demonstration'
                        }
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </div>

                {/* Last Update */}
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Last update</div>
                  <div className="text-sm font-medium">{formatLastUpdate(lastUpdate)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </TooltipProvider>
  );
}