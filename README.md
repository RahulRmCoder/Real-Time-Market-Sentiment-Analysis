# Market Sentiment Dashboard

A professional, real-time market sentiment analysis dashboard built with React, TypeScript, and Tailwind CSS. This dashboard aggregates and analyzes sentiment from financial news, social media, economic events, and financial reports to provide comprehensive market insights.

![Dashboard Preview](https://via.placeholder.com/800x600/1a1a1a/ffffff?text=Market+Sentiment+Dashboard)

## 🚀 Features

### Core Functionality
- **Real-time Sentiment Analysis** - Aggregated sentiment scoring from multiple data sources
- **Multi-source Data Integration** - News, social media, economic events, and financial reports
- **Interactive Visualizations** - Charts, gauges, and word clouds with real-time updates
- **Intelligent Recommendations** - AI-powered buy/sell/hold suggestions with confidence scoring
- **Advanced Filtering** - Time-based, source-specific, and sentiment-based data filtering

### Technical Features
- **Responsive Design** - Mobile-first approach with professional financial UI
- **Dark/Light Theme** - Seamless theme switching with persistent preferences
- **Auto-refresh** - Configurable automatic data updates (5m, 15m, 30m, 1h intervals)
- **Export Capabilities** - CSV export for trend data and analysis results
- **Modular Architecture** - Component-based design ready for micro-frontend integration

## 🏗️ Architecture

### Component Structure
```
src/
├── components/
│   ├── Dashboard.tsx           # Main orchestrator component
│   ├── Navigation.tsx          # Top navigation with search and controls
│   ├── SentimentGauge.tsx      # Circular sentiment score display
│   ├── SentimentCards.tsx      # Source-specific sentiment cards
│   ├── TrendChart.tsx          # Multi-line sentiment trend chart
│   ├── WordCloud.tsx           # Keyword frequency visualization
│   ├── NewsFeed.tsx            # News articles with sentiment analysis
│   └── RecommendationWidget.tsx # AI-generated trading recommendations
├── types/
│   └── sentiment.ts            # TypeScript interfaces and types
└── data/
    └── mockData.ts             # Mock data for development/demo
```

### Data Flow
1. **Dashboard Component** - Central state management and API orchestration
2. **Individual Components** - Receive props and handle user interactions
3. **Mock Data Layer** - Provides realistic test data for development
4. **API Integration Points** - Ready for REST API or GraphQL integration

## 🔧 Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Modern web browser

### Quick Start
```bash
# Clone the repository
git clone <repository-url>
cd market-sentiment-dashboard

# Install dependencies
npm install

# Start development server
npm run dev
```

The dashboard will be available at `http://localhost:8080`

### Production Build
```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 📊 Data Integration

### Current Implementation
The dashboard currently uses comprehensive mock data that simulates real market conditions:

- **Sample Instruments**: AAPL, MSFT, GOOGL, TSLA, NFLX, etc.
- **Realistic Sentiment Scores**: 0-5 scale with confidence ratings
- **Historical Trends**: 30-day sentiment progression
- **News Articles**: Categorized by earnings, M&A, regulatory, economic
- **Economic Events**: Fed decisions, PMI data, consumer confidence

### API Integration Points

#### Instrument Data Endpoint
```typescript
// GET /api/instruments/{symbol}
interface InstrumentResponse {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}
```

#### Sentiment Analysis Endpoint
```typescript
// GET /api/sentiment/{symbol}?timeRange={range}
interface SentimentResponse {
  overall: SentimentScore;
  sources: {
    news: SentimentSource;
    social: SentimentSource;
    economic: SentimentSource;
    reports: SentimentSource;
  };
  lastUpdated: string;
}
```

#### News Data Endpoint
```typescript
// GET /api/news/{symbol}?limit={n}&category={cat}
interface NewsResponse {
  articles: NewsItem[];
  pagination: PaginationInfo;
}
```

### Integration Steps
1. Replace mock data imports in `Dashboard.tsx`
2. Implement API service layer in `src/services/`
3. Add error handling and loading states
4. Configure authentication if required
5. Set up real-time updates via WebSocket or polling

## 🎨 Design System

### Color Palette
- **Primary**: Financial blue (#3b82f6) for navigation and CTAs
- **Sentiment Colors**: 
  - Positive: Green (#10b981)
  - Neutral: Yellow (#f59e0b)  
  - Negative: Red (#ef4444)
- **Background**: Dark theme optimized for financial professionals
- **Accents**: Consistent with financial application standards

### Typography
- **Primary Font**: Inter (clean, professional)
- **Monospace**: JetBrains Mono (for data display)
- **Responsive scaling** across all screen sizes

### Component Variants
All components support multiple variants and can be easily customized:
```typescript
<SentimentGauge size="lg" showBreakdown={true} />
<TrendChart height={400} timeRange="month" />
<NewsFeed compact={false} showFilters={true} />
```

## 🔍 Component Documentation

### SentimentGauge
**Purpose**: Display overall sentiment score with visual indicator
**Props**: 
- `sentiment: SentimentScore` - Overall sentiment data
- `size: 'sm' | 'md' | 'lg'` - Display size
- `showBreakdown: boolean` - Show detailed percentages

### TrendChart  
**Purpose**: Multi-line chart showing sentiment trends over time
**Props**:
- `data: TrendData` - Historical sentiment data by source
- `timeRange: TimeRange` - Display period (day/week/month/year)
- `onTimeRangeChange: (range) => void` - Time period selection

### WordCloud
**Purpose**: Visual representation of keyword frequency and sentiment
**Props**:
- `words: WordCloudItem[]` - Word frequency and sentiment data
- `maxWords: number` - Maximum words to display
- `onWordClick: (word) => void` - Word selection callback

### RecommendationWidget
**Purpose**: AI-generated trading recommendations with explanations
**Props**:
- `recommendation: Recommendation` - AI recommendation data
- `currentPrice: number` - Current instrument price
- `showDetails: boolean` - Expand reasoning by default

## 📱 Responsive Design

### Breakpoints
- **Mobile**: 320px - 768px (vertical stack, simplified navigation)
- **Tablet**: 768px - 1024px (2-column grid, condensed charts)
- **Desktop**: 1024px+ (full multi-column layout)

### Mobile Optimizations
- Touch-friendly controls and hover states
- Simplified navigation with collapsible elements
- Optimized chart interactions for small screens
- Progressive enhancement for feature-rich desktop experience

## 🚀 Performance

### Optimizations
- **Lazy Loading**: Components load as needed
- **Memoization**: React.memo and useMemo for expensive calculations
- **Virtualization**: For large data sets (news feed, word cloud)
- **Code Splitting**: Route-based and component-based splitting

### Bundle Analysis
```bash
# Analyze bundle size
npm run build
npm run analyze
```

## 🔒 Security Considerations

### Data Handling
- All API calls should use HTTPS
- Implement proper CORS policies
- Sanitize user inputs for search functionality
- Rate limiting for API endpoints

### Authentication Integration
```typescript
// Example auth integration point
const Dashboard = ({ authToken, userPermissions }) => {
  // Component implementation with auth context
};
```

## 🧪 Testing Strategy

### Component Testing
```bash
# Run component tests
npm run test

# Run with coverage
npm run test:coverage
```

### E2E Testing
```bash
# Run end-to-end tests
npm run test:e2e
```

### Testing Approach
- **Unit Tests**: Component logic and utilities
- **Integration Tests**: Component interactions and data flow
- **Visual Regression**: UI consistency across updates
- **Performance Tests**: Load times and interaction responsiveness

## 🚀 Deployment

### Environment Configuration
```bash
# Production environment variables
VITE_API_BASE_URL=https://api.sentiment-dashboard.com
VITE_WS_URL=wss://ws.sentiment-dashboard.com
VITE_ANALYTICS_ID=your-analytics-id
```

### Deployment Platforms
- **Vercel**: Zero-config deployment with preview environments
- **Netlify**: Continuous deployment with form handling
- **AWS S3 + CloudFront**: Enterprise-grade CDN distribution
- **Docker**: Containerized deployment for any platform

## 📈 Analytics & Monitoring

### Metrics to Track
- **User Engagement**: Time on dashboard, feature usage
- **Performance**: Load times, API response times
- **Business Metrics**: Instrument searches, recommendation interactions
- **Error Tracking**: Component errors, API failures

### Implementation
```typescript
// Example analytics integration
const trackEvent = (event: string, properties: object) => {
  // Analytics implementation
};
```

## 🔧 Customization

### Theme Customization
Modify `src/index.css` for color scheme changes:
```css
:root {
  --primary: 210 100% 58%;  /* Your brand color */
  --sentiment-positive: 142 76% 36%;  /* Custom positive color */
}
```

### Component Extensions
Add new data sources by extending the sentiment types:
```typescript
interface CustomSentimentSource extends SentimentSource {
  type: 'news' | 'social' | 'economic' | 'reports' | 'custom';
  customMetrics?: CustomMetrics;
}
```

## 📋 Roadmap

### Planned Features
- **Real-time Updates**: WebSocket integration for live data
- **Advanced Analytics**: Portfolio-level sentiment analysis
- **Alert System**: Customizable sentiment threshold notifications
- **Collaboration Tools**: Shared dashboards and annotations
- **Mobile App**: React Native version for iOS/Android

### Technical Improvements
- **Micro-frontend Architecture**: Independent deployment of components
- **GraphQL Integration**: More efficient data fetching
- **Advanced Caching**: Redis-based data caching strategy
- **Accessibility**: WCAG 2.1 AA compliance

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Code Standards
- **TypeScript**: Strict mode enabled, full type coverage
- **ESLint**: Airbnb configuration with custom rules
- **Prettier**: Automatic code formatting
- **Commit Messages**: Conventional commits format

## 📄 License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

## 💬 Support

### Documentation
- **Component API**: Detailed prop specifications in component files
- **Integration Guide**: Step-by-step API integration instructions
- **Troubleshooting**: Common issues and solutions

### Community
- **Issues**: GitHub Issues for bug reports and feature requests
- **Discussions**: GitHub Discussions for questions and ideas
- **Discord**: Real-time community support

---

**Built with ❤️ for the financial technology community**