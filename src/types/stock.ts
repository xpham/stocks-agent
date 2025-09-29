export interface Stock {
  symbol: string;
  name: string;
  currentPrice: number;
  previousClose: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  sector?: string;
  lastUpdated: string;
}

export interface StockEvent {
  id: string;
  symbol: string;
  eventType: EventType;
  title: string;
  description: string;
  publishedAt: string;
  source: string;
  sentiment: Sentiment;
  impactScore: number; // 0.0 to 1.0
  url?: string;
  isLeak?: boolean; // For beforehand information
  confidence?: number; // Confidence in the leak/rumor
}

export enum EventType {
  ACQUISITION = 'ACQUISITION',
  MERGER = 'MERGER',
  EARNINGS_BEAT = 'EARNINGS_BEAT',
  PARTNERSHIP = 'PARTNERSHIP',
  PRODUCT_LAUNCH = 'PRODUCT_LAUNCH',
  FDA_APPROVAL = 'FDA_APPROVAL',
  CONTRACT_WIN = 'CONTRACT_WIN',
  ANALYST_UPGRADE = 'ANALYST_UPGRADE',
  DIVIDEND_INCREASE = 'DIVIDEND_INCREASE',
  STOCK_BUYBACK = 'STOCK_BUYBACK',
  LEAK = 'LEAK',
  RUMOR = 'RUMOR',
  INSIDER_TRADING = 'INSIDER_TRADING',
  OTHER = 'OTHER'
}

export enum Sentiment {
  VERY_POSITIVE = 'VERY_POSITIVE',
  POSITIVE = 'POSITIVE',
  NEUTRAL = 'NEUTRAL',
  NEGATIVE = 'NEGATIVE',
  VERY_NEGATIVE = 'VERY_NEGATIVE'
}

export interface StockWithEvents {
  stock: Stock;
  events: StockEvent[];
  riseScore: number; // 0-100 calculated score
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  prediction: {
    targetPrice?: number;
    timeframe?: string;
    confidence: number;
  };
}

export interface MarketAlert {
  id: string;
  type: 'OPPORTUNITY' | 'WARNING' | 'NEWS';
  title: string;
  message: string;
  stocks: string[];
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  timestamp: string;
}

export interface FilterOptions {
  minRiseScore: number;
  eventTypes: EventType[];
  sectors: string[];
  includeLeaks: boolean;
  minConfidence: number;
}
