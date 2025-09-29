import { Stock, StockEvent, StockWithEvents, EventType, Sentiment, MarketAlert } from '../types/stock';

class StockService {
  private watchedSymbols = [
    'AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN', 'META', 'NVDA', 'AMD', 
    'NFLX', 'CRM', 'ADBE', 'ORCL', 'IBM', 'INTC', 'CSCO', 'PYPL',
    'UBER', 'SPOT', 'ZM', 'SHOP', 'SQ', 'ROKU', 'TWLO', 'OKTA'
  ];

  private subscribers: ((data: StockWithEvents[]) => void)[] = [];
  private alertSubscribers: ((alert: MarketAlert) => void)[] = [];
  private isRunning = false;

  subscribe(callback: (data: StockWithEvents[]) => void) {
    this.subscribers.push(callback);
    if (!this.isRunning) {
      this.startRealTimeUpdates();
    }
    // Send initial data
    this.getStocksWithEvents().then(callback);
  }

  subscribeToAlerts(callback: (alert: MarketAlert) => void) {
    this.alertSubscribers.push(callback);
  }

  unsubscribe(callback: (data: StockWithEvents[]) => void) {
    this.subscribers = this.subscribers.filter(sub => sub !== callback);
    if (this.subscribers.length === 0) {
      this.isRunning = false;
    }
  }

  private startRealTimeUpdates() {
    this.isRunning = true;
    
    const updateData = async () => {
      if (!this.isRunning) return;
      
      try {
        const data = await this.getStocksWithEvents();
        this.subscribers.forEach(callback => callback(data));
        
        // Randomly generate alerts
        if (Math.random() < 0.1) { // 10% chance per update
          const alert = this.generateRandomAlert(data);
          this.alertSubscribers.forEach(callback => callback(alert));
        }
      } catch (error) {
        console.error('Error updating stock data:', error);
      }
      
      setTimeout(updateData, 3000); // Update every 3 seconds
    };

    updateData();
  }

  async getStocksWithEvents(): Promise<StockWithEvents[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return this.watchedSymbols.map(symbol => {
      const stock = this.generateMockStock(symbol);
      const events = this.generateMockEvents(symbol);
      const riseScore = this.calculateRiseScore(stock, events);
      const riskLevel = this.calculateRiskLevel(riseScore, events);
      const prediction = this.generatePrediction(stock, events, riseScore);
      
      return {
        stock,
        events,
        riseScore,
        riskLevel,
        prediction
      };
    }).sort((a, b) => b.riseScore - a.riseScore);
  }

  private generateMockStock(symbol: string): Stock {
    const basePrice = this.getBasePrice(symbol);
    const volatility = Math.random() * 0.1 - 0.05; // -5% to +5%
    const changePercent = (Math.random() * 10 - 3) + (volatility * 100); // Bias toward positive
    const currentPrice = basePrice * (1 + changePercent / 100);
    const previousClose = basePrice;
    
    return {
      symbol,
      name: this.getCompanyName(symbol),
      currentPrice: Number(currentPrice.toFixed(2)),
      previousClose: Number(previousClose.toFixed(2)),
      changePercent: Number(changePercent.toFixed(2)),
      volume: Math.floor(Math.random() * 50_000_000) + 1_000_000,
      marketCap: Math.floor(Math.random() * 2_000_000_000_000) + 100_000_000_000,
      sector: this.getSector(symbol),
      lastUpdated: new Date().toISOString()
    };
  }

  private generateMockEvents(symbol: string): StockEvent[] {
    const eventCount = Math.floor(Math.random() * 4); // 0-3 events
    const events: StockEvent[] = [];
    
    for (let i = 0; i < eventCount; i++) {
      const eventType = this.getRandomEventType();
      const isLeak = Math.random() < 0.2; // 20% chance of leak
      
      events.push({
        id: `${symbol}_${Date.now()}_${i}`,
        symbol,
        eventType,
        title: this.generateEventTitle(symbol, eventType, isLeak),
        description: this.generateEventDescription(symbol, eventType, isLeak),
        publishedAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
        source: this.getRandomSource(),
        sentiment: this.getSentimentForEventType(eventType),
        impactScore: Math.random() * 0.7 + 0.3, // 0.3 to 1.0
        url: `https://example.com/news/${symbol}_${i}`,
        isLeak,
        confidence: isLeak ? Math.random() * 0.4 + 0.4 : Math.random() * 0.3 + 0.7 // Leaks have lower confidence
      });
    }
    
    return events;
  }

  private calculateRiseScore(stock: Stock, events: StockEvent[]): number {
    let score = 50; // Base score
    
    // Technical indicators
    if (stock.changePercent > 0) score += 10;
    if (stock.changePercent > 3) score += 10;
    if (stock.changePercent > 5) score += 15;
    
    // Volume factor
    if (stock.volume > 10_000_000) score += 5;
    if (stock.volume > 25_000_000) score += 10;
    
    // Event-based scoring
    events.forEach(event => {
      let eventScore = event.impactScore * 30;
      
      // Sentiment multiplier
      switch (event.sentiment) {
        case Sentiment.VERY_POSITIVE:
          eventScore *= 1.5;
          break;
        case Sentiment.POSITIVE:
          eventScore *= 1.2;
          break;
        case Sentiment.NEUTRAL:
          eventScore *= 0.8;
          break;
        case Sentiment.NEGATIVE:
          eventScore *= 0.5;
          break;
        case Sentiment.VERY_NEGATIVE:
          eventScore *= 0.2;
          break;
      }
      
      // Event type bonus
      switch (event.eventType) {
        case EventType.ACQUISITION:
        case EventType.MERGER:
          eventScore += 20;
          break;
        case EventType.EARNINGS_BEAT:
          eventScore += 15;
          break;
        case EventType.LEAK:
        case EventType.RUMOR:
          eventScore += 25; // High potential but risky
          break;
        case EventType.FDA_APPROVAL:
          eventScore += 30;
          break;
      }
      
      // Confidence factor for leaks
      if (event.isLeak && event.confidence) {
        eventScore *= event.confidence;
      }
      
      score += eventScore;
    });
    
    return Math.min(Math.max(score, 0), 100);
  }

  private calculateRiskLevel(riseScore: number, events: StockEvent[]): 'LOW' | 'MEDIUM' | 'HIGH' {
    const hasLeaks = events.some(e => e.isLeak);
    const hasHighImpactEvents = events.some(e => e.impactScore > 0.8);
    
    if (hasLeaks || riseScore > 85) return 'HIGH';
    if (hasHighImpactEvents || riseScore > 70) return 'MEDIUM';
    return 'LOW';
  }

  private generatePrediction(stock: Stock, events: StockEvent[], riseScore: number) {
    const hasSignificantEvents = events.some(e => e.impactScore > 0.7);
    const targetMultiplier = hasSignificantEvents ? 1.1 + (riseScore / 1000) : 1.05 + (riseScore / 2000);
    
    return {
      targetPrice: Number((stock.currentPrice * targetMultiplier).toFixed(2)),
      timeframe: hasSignificantEvents ? '1-2 weeks' : '1-3 months',
      confidence: Math.min(riseScore / 100, 0.95)
    };
  }

  private generateRandomAlert(stocks: StockWithEvents[]): MarketAlert {
    const topStock = stocks[0];
    const alertTypes = ['OPPORTUNITY', 'WARNING', 'NEWS'] as const;
    const type = alertTypes[Math.floor(Math.random() * alertTypes.length)];
    
    return {
      id: `alert_${Date.now()}`,
      type,
      title: this.generateAlertTitle(type, topStock),
      message: this.generateAlertMessage(type, topStock),
      stocks: [topStock.stock.symbol],
      severity: topStock.riskLevel === 'HIGH' ? 'HIGH' : 'MEDIUM',
      timestamp: new Date().toISOString()
    };
  }

  private generateAlertTitle(type: MarketAlert['type'], stock: StockWithEvents): string {
    switch (type) {
      case 'OPPORTUNITY':
        return `🚀 High Rise Potential: ${stock.stock.symbol}`;
      case 'WARNING':
        return `⚠️ Risk Alert: ${stock.stock.symbol}`;
      case 'NEWS':
        return `📰 Breaking: ${stock.stock.symbol} News`;
    }
  }

  private generateAlertMessage(type: MarketAlert['type'], stock: StockWithEvents): string {
    const score = stock.riseScore.toFixed(0);
    switch (type) {
      case 'OPPORTUNITY':
        return `${stock.stock.name} shows ${score}% rise potential with ${stock.events.length} positive events detected.`;
      case 'WARNING':
        return `High volatility detected for ${stock.stock.name}. Current rise score: ${score}%`;
      case 'NEWS':
        return `New market-moving events detected for ${stock.stock.name}. Monitor closely.`;
    }
  }

  // Helper methods
  private getBasePrice(symbol: string): number {
    const prices: Record<string, number> = {
      'AAPL': 175, 'GOOGL': 135, 'MSFT': 340, 'TSLA': 250, 'AMZN': 145,
      'META': 320, 'NVDA': 450, 'AMD': 110, 'NFLX': 400, 'CRM': 210,
      'ADBE': 520, 'ORCL': 115, 'IBM': 140, 'INTC': 45, 'CSCO': 50,
      'PYPL': 60, 'UBER': 45, 'SPOT': 150, 'ZM': 70, 'SHOP': 65,
      'SQ': 75, 'ROKU': 65, 'TWLO': 60, 'OKTA': 80
    };
    return prices[symbol] || Math.random() * 200 + 50;
  }

  private getCompanyName(symbol: string): string {
    const names: Record<string, string> = {
      'AAPL': 'Apple Inc.', 'GOOGL': 'Alphabet Inc.', 'MSFT': 'Microsoft Corporation',
      'TSLA': 'Tesla, Inc.', 'AMZN': 'Amazon.com, Inc.', 'META': 'Meta Platforms, Inc.',
      'NVDA': 'NVIDIA Corporation', 'AMD': 'Advanced Micro Devices', 'NFLX': 'Netflix, Inc.',
      'CRM': 'Salesforce, Inc.', 'ADBE': 'Adobe Inc.', 'ORCL': 'Oracle Corporation',
      'IBM': 'International Business Machines', 'INTC': 'Intel Corporation',
      'CSCO': 'Cisco Systems, Inc.', 'PYPL': 'PayPal Holdings, Inc.',
      'UBER': 'Uber Technologies, Inc.', 'SPOT': 'Spotify Technology S.A.',
      'ZM': 'Zoom Video Communications', 'SHOP': 'Shopify Inc.',
      'SQ': 'Block, Inc.', 'ROKU': 'Roku, Inc.', 'TWLO': 'Twilio Inc.',
      'OKTA': 'Okta, Inc.'
    };
    return names[symbol] || `${symbol} Corporation`;
  }

  private getSector(symbol: string): string {
    const sectors: Record<string, string> = {
      'AAPL': 'Technology', 'GOOGL': 'Technology', 'MSFT': 'Technology',
      'TSLA': 'Automotive', 'AMZN': 'E-commerce', 'META': 'Technology',
      'NVDA': 'Technology', 'AMD': 'Technology', 'NFLX': 'Entertainment',
      'CRM': 'Software', 'ADBE': 'Software', 'ORCL': 'Software',
      'IBM': 'Technology', 'INTC': 'Technology', 'CSCO': 'Technology',
      'PYPL': 'Financial Services', 'UBER': 'Transportation', 'SPOT': 'Entertainment',
      'ZM': 'Technology', 'SHOP': 'E-commerce', 'SQ': 'Financial Services',
      'ROKU': 'Entertainment', 'TWLO': 'Technology', 'OKTA': 'Technology'
    };
    return sectors[symbol] || 'Technology';
  }

  private getRandomEventType(): EventType {
    const types = Object.values(EventType);
    return types[Math.floor(Math.random() * types.length)];
  }

  private getRandomSource(): string {
    const sources = [
      'Reuters', 'Bloomberg', 'MarketWatch', 'Yahoo Finance', 'CNBC',
      'Financial Times', 'Wall Street Journal', 'TechCrunch', 'Insider Trading Alert',
      'SEC Filings', 'Industry Insider', 'Anonymous Source'
    ];
    return sources[Math.floor(Math.random() * sources.length)];
  }

  private getSentimentForEventType(eventType: EventType): Sentiment {
    switch (eventType) {
      case EventType.ACQUISITION:
      case EventType.MERGER:
      case EventType.EARNINGS_BEAT:
      case EventType.FDA_APPROVAL:
        return Sentiment.VERY_POSITIVE;
      case EventType.PARTNERSHIP:
      case EventType.PRODUCT_LAUNCH:
      case EventType.ANALYST_UPGRADE:
      case EventType.DIVIDEND_INCREASE:
      case EventType.STOCK_BUYBACK:
        return Sentiment.POSITIVE;
      case EventType.LEAK:
      case EventType.RUMOR:
        return Math.random() > 0.3 ? Sentiment.POSITIVE : Sentiment.NEUTRAL;
      default:
        return Sentiment.NEUTRAL;
    }
  }

  private generateEventTitle(symbol: string, eventType: EventType, isLeak: boolean): string {
    const prefix = isLeak ? '🔥 LEAK: ' : '';
    
    switch (eventType) {
      case EventType.ACQUISITION:
        return `${prefix}${symbol} in acquisition talks with major competitor`;
      case EventType.MERGER:
        return `${prefix}${symbol} merger discussions leaked`;
      case EventType.EARNINGS_BEAT:
        return `${prefix}${symbol} expected to beat earnings by 20%`;
      case EventType.PARTNERSHIP:
        return `${prefix}${symbol} forming strategic partnership`;
      case EventType.PRODUCT_LAUNCH:
        return `${prefix}${symbol} revolutionary product launch imminent`;
      case EventType.FDA_APPROVAL:
        return `${prefix}${symbol} FDA approval expected this week`;
      case EventType.CONTRACT_WIN:
        return `${prefix}${symbol} wins $2B government contract`;
      case EventType.ANALYST_UPGRADE:
        return `${prefix}Multiple analysts upgrading ${symbol} target`;
      case EventType.LEAK:
        return `🔥 INSIDER: ${symbol} major announcement coming`;
      case EventType.RUMOR:
        return `📢 RUMOR: ${symbol} potential game-changer`;
      default:
        return `${prefix}${symbol} significant development`;
    }
  }

  private generateEventDescription(symbol: string, eventType: EventType, isLeak: boolean): string {
    const confidence = isLeak ? 'Unconfirmed sources suggest' : 'Reports indicate';
    
    switch (eventType) {
      case EventType.ACQUISITION:
        return `${confidence} ${symbol} is in advanced talks to acquire a key competitor, potentially expanding market share by 30%.`;
      case EventType.MERGER:
        return `${confidence} merger discussions could create a $50B+ entity with significant synergies.`;
      case EventType.EARNINGS_BEAT:
        return `${confidence} quarterly earnings will significantly exceed analyst expectations due to strong operational performance.`;
      case EventType.PARTNERSHIP:
        return `${confidence} a strategic partnership announcement will drive substantial revenue growth opportunities.`;
      case EventType.PRODUCT_LAUNCH:
        return `${confidence} the upcoming product launch could revolutionize the industry and capture significant market share.`;
      case EventType.FDA_APPROVAL:
        return `${confidence} FDA approval is imminent, opening a multi-billion dollar market opportunity.`;
      case EventType.LEAK:
        return `Insider sources hint at a major corporate development that could significantly impact stock price.`;
      case EventType.RUMOR:
        return `Market rumors suggest significant positive developments are brewing behind the scenes.`;
      default:
        return `${confidence} significant positive developments are expected to impact the stock price favorably.`;
    }
  }
}

export const stockService = new StockService();
