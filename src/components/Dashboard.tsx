import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw, TrendingUp, AlertCircle, Zap, Target } from 'lucide-react';
import { StockCard } from './StockCard';
import { AlertBanner } from './AlertBanner';
import { StockWithEvents, MarketAlert, FilterOptions, EventType } from '../types/stock';
import { stockService } from '../services/stockService';

export const Dashboard: React.FC = () => {
  const [stocks, setStocks] = useState<StockWithEvents[]>([]);
  const [filteredStocks, setFilteredStocks] = useState<StockWithEvents[]>([]);
  const [alerts, setAlerts] = useState<MarketAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    minRiseScore: 0,
    eventTypes: [],
    sectors: [],
    includeLeaks: true,
    minConfidence: 0
  });

  useEffect(() => {
    const handleStockUpdate = (data: StockWithEvents[]) => {
      setStocks(data);
      setLoading(false);
    };

    const handleAlert = (alert: MarketAlert) => {
      setAlerts(prev => [alert, ...prev].slice(0, 5)); // Keep only 5 most recent alerts
    };

    stockService.subscribe(handleStockUpdate);
    stockService.subscribeToAlerts(handleAlert);

    return () => {
      stockService.unsubscribe(handleStockUpdate);
    };
  }, []);

  useEffect(() => {
    let filtered = stocks;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(stock =>
        stock.stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stock.stock.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Rise score filter
    filtered = filtered.filter(stock => stock.riseScore >= filters.minRiseScore);

    // Event type filter
    if (filters.eventTypes.length > 0) {
      filtered = filtered.filter(stock =>
        stock.events.some(event => filters.eventTypes.includes(event.eventType))
      );
    }

    // Sector filter
    if (filters.sectors.length > 0) {
      filtered = filtered.filter(stock =>
        filters.sectors.includes(stock.stock.sector || '')
      );
    }

    // Leaks filter
    if (!filters.includeLeaks) {
      filtered = filtered.filter(stock =>
        !stock.events.some(event => event.isLeak)
      );
    }

    // Confidence filter
    filtered = filtered.filter(stock =>
      stock.prediction.confidence >= filters.minConfidence
    );

    setFilteredStocks(filtered);
  }, [stocks, searchTerm, filters]);

  const dismissAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  const topOpportunities = filteredStocks.filter(stock => stock.riseScore >= 70).slice(0, 3);
  const recentEvents = filteredStocks.filter(stock => stock.events.length > 0).slice(0, 6);
  const leaksAndRumors = filteredStocks.filter(stock => 
    stock.events.some(event => event.isLeak || event.eventType === EventType.RUMOR)
  ).slice(0, 4);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading market data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <AlertBanner alerts={alerts} onDismiss={dismissAlert} />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                📈 Stocks Dashboard
              </h1>
              <p className="text-gray-600">
                Live market opportunities • Tracking {stocks.length} stocks
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Live Updates</span>
              </div>
              
              <button
                onClick={() => window.location.reload()}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search stocks by symbol or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 border rounded-lg transition-colors ${
                showFilters ? 'bg-blue-50 border-blue-300 text-blue-700' : 'border-gray-300 hover:bg-gray-50'
              }`}
            >
              <Filter className="w-5 h-5" />
              Filters
            </button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Rise Score: {filters.minRiseScore}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={filters.minRiseScore}
                    onChange={(e) => setFilters(prev => ({ ...prev, minRiseScore: Number(e.target.value) }))}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Confidence: {Math.round(filters.minConfidence * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={filters.minConfidence}
                    onChange={(e) => setFilters(prev => ({ ...prev, minConfidence: Number(e.target.value) }))}
                    className="w-full"
                  />
                </div>
                
                <div className="flex items-center">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filters.includeLeaks}
                      onChange={(e) => setFilters(prev => ({ ...prev, includeLeaks: e.target.checked }))}
                      className="rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Include Leaks & Rumors</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{topOpportunities.length}</p>
                  <p className="text-sm text-gray-600">Top Opportunities</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <AlertCircle className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{recentEvents.length}</p>
                  <p className="text-sm text-gray-600">With Recent Events</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Zap className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{leaksAndRumors.length}</p>
                  <p className="text-sm text-gray-600">Leaks & Rumors</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Target className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(filteredStocks.reduce((acc, stock) => acc + stock.riseScore, 0) / filteredStocks.length || 0)}%
                  </p>
                  <p className="text-sm text-gray-600">Avg Rise Score</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Opportunities */}
        {topOpportunities.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              🚀 Top Opportunities
              <span className="text-sm font-normal text-gray-500">({topOpportunities.length})</span>
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {topOpportunities.map((stock) => (
                <StockCard key={stock.stock.symbol} stockWithEvents={stock} />
              ))}
            </div>
          </div>
        )}

        {/* Leaks & Rumors */}
        {leaksAndRumors.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              🔥 Leaks & Rumors
              <span className="text-sm font-normal text-gray-500">({leaksAndRumors.length})</span>
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {leaksAndRumors.map((stock) => (
                <StockCard key={stock.stock.symbol} stockWithEvents={stock} />
              ))}
            </div>
          </div>
        )}

        {/* All Stocks */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            📊 All Stocks
            <span className="text-sm font-normal text-gray-500">({filteredStocks.length})</span>
          </h2>
          
          {filteredStocks.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No stocks match your current filters</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilters({
                    minRiseScore: 0,
                    eventTypes: [],
                    sectors: [],
                    includeLeaks: true,
                    minConfidence: 0
                  });
                }}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredStocks.map((stock) => (
                <StockCard key={stock.stock.symbol} stockWithEvents={stock} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
