import React from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, Target, Clock, Shield } from 'lucide-react';
import { StockWithEvents, EventType, Sentiment } from '../types/stock';
import { formatCurrency, formatPercent, formatVolume, getTimeAgo } from '../utils/formatters';

interface StockCardProps {
  stockWithEvents: StockWithEvents;
  onClick?: () => void;
}

export const StockCard: React.FC<StockCardProps> = ({ stockWithEvents, onClick }) => {
  const { stock, events, riseScore, riskLevel, prediction } = stockWithEvents;
  const isPositive = stock.changePercent >= 0;

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'LOW': return 'text-green-600 bg-green-50';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-50';
      case 'HIGH': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-gradient-to-r from-green-500 to-emerald-500';
    if (score >= 60) return 'bg-gradient-to-r from-yellow-500 to-orange-500';
    if (score >= 40) return 'bg-gradient-to-r from-blue-500 to-indigo-500';
    return 'bg-gradient-to-r from-gray-400 to-gray-500';
  };

  const getEventIcon = (eventType: EventType) => {
    switch (eventType) {
      case EventType.ACQUISITION:
      case EventType.MERGER:
        return '🤝';
      case EventType.EARNINGS_BEAT:
        return '📈';
      case EventType.LEAK:
        return '🔥';
      case EventType.RUMOR:
        return '👂';
      case EventType.FDA_APPROVAL:
        return '✅';
      default:
        return '📰';
    }
  };

  return (
    <div 
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 cursor-pointer group"
      onClick={onClick}
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-xl font-bold text-gray-900">{stock.symbol}</h3>
              <div className={`px-3 py-1 rounded-full text-xs font-semibold ${getRiskColor(riskLevel)}`}>
                <Shield className="w-3 h-3 inline mr-1" />
                {riskLevel} RISK
              </div>
            </div>
            <p className="text-sm text-gray-600 truncate">{stock.name}</p>
            <p className="text-xs text-gray-500">{stock.sector}</p>
          </div>
          
          {/* Rise Score */}
          <div className="text-center">
            <div className={`w-16 h-16 rounded-full ${getScoreColor(riseScore)} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
              {Math.round(riseScore)}%
            </div>
            <p className="text-xs text-gray-500 mt-1">Rise Score</p>
          </div>
        </div>

        {/* Price Info */}
        <div className="flex justify-between items-center mb-4">
          <div>
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(stock.currentPrice)}
            </div>
            <div className="text-sm text-gray-500">
              Vol: {formatVolume(stock.volume)}
            </div>
          </div>
          
          <div className={`flex items-center gap-1 px-3 py-2 rounded-lg ${
            isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span className="font-semibold">
              {isPositive ? '+' : ''}{formatPercent(stock.changePercent)}
            </span>
          </div>
        </div>

        {/* Prediction */}
        {prediction.targetPrice && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">Target: {formatCurrency(prediction.targetPrice)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-blue-700">
                <Clock className="w-3 h-3" />
                {prediction.timeframe}
              </div>
            </div>
            <div className="mt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-blue-600">Confidence</span>
                <span className="font-medium text-blue-800">{Math.round(prediction.confidence * 100)}%</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-1.5 mt-1">
                <div 
                  className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${prediction.confidence * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Events */}
        {events.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-gray-700">Recent Events</h4>
              <span className="text-xs text-gray-500">{events.length} event{events.length !== 1 ? 's' : ''}</span>
            </div>
            
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {events.slice(0, 3).map((event, index) => (
                <div key={event.id} className="flex items-start gap-3 p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <span className="text-lg">{getEventIcon(event.eventType)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-xs font-medium text-gray-900 truncate">{event.title}</p>
                      {event.isLeak && (
                        <span className="px-1.5 py-0.5 bg-red-100 text-red-700 text-xs rounded font-medium">
                          LEAK
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-500">{event.source}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">{getTimeAgo(event.publishedAt)}</span>
                        <div className={`w-2 h-2 rounded-full ${
                          event.sentiment === Sentiment.VERY_POSITIVE ? 'bg-green-500' :
                          event.sentiment === Sentiment.POSITIVE ? 'bg-green-400' :
                          event.sentiment === Sentiment.NEUTRAL ? 'bg-gray-400' :
                          event.sentiment === Sentiment.NEGATIVE ? 'bg-red-400' : 'bg-red-500'
                        }`} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {events.length > 3 && (
              <p className="text-xs text-center text-gray-500 py-1">
                +{events.length - 3} more events
              </p>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Last updated: {getTimeAgo(stock.lastUpdated)}</span>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Live</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
