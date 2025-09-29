import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, TrendingUp, Newspaper, Bell } from 'lucide-react';
import { MarketAlert } from '../types/stock';
import { getTimeAgo } from '../utils/formatters';

interface AlertBannerProps {
  alerts: MarketAlert[];
  onDismiss: (alertId: string) => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ alerts, onDismiss }) => {
  const [currentAlertIndex, setCurrentAlertIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (alerts.length > 0) {
      setIsVisible(true);
      const interval = setInterval(() => {
        setCurrentAlertIndex((prev) => (prev + 1) % alerts.length);
      }, 5000); // Rotate every 5 seconds

      return () => clearInterval(interval);
    } else {
      setIsVisible(false);
    }
  }, [alerts.length]);

  if (!isVisible || alerts.length === 0) return null;

  const currentAlert = alerts[currentAlertIndex];

  const getAlertIcon = (type: MarketAlert['type']) => {
    switch (type) {
      case 'OPPORTUNITY':
        return <TrendingUp className="w-5 h-5" />;
      case 'WARNING':
        return <AlertTriangle className="w-5 h-5" />;
      case 'NEWS':
        return <Newspaper className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const getAlertColors = (severity: MarketAlert['severity']) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-red-600 text-white border-red-700';
      case 'HIGH':
        return 'bg-orange-500 text-white border-orange-600';
      case 'MEDIUM':
        return 'bg-blue-500 text-white border-blue-600';
      case 'LOW':
        return 'bg-green-500 text-white border-green-600';
      default:
        return 'bg-gray-500 text-white border-gray-600';
    }
  };

  return (
    <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-2xl w-full mx-4 rounded-lg border-2 shadow-lg animate-bounce-slow ${getAlertColors(currentAlert.severity)}`}>
      <div className="flex items-center gap-3 p-4">
        <div className="flex-shrink-0">
          {getAlertIcon(currentAlert.type)}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-sm">{currentAlert.title}</h3>
            <span className="px-2 py-0.5 bg-white bg-opacity-20 rounded text-xs font-medium">
              {currentAlert.severity}
            </span>
          </div>
          <p className="text-sm opacity-90">{currentAlert.message}</p>
          <div className="flex items-center gap-4 mt-2 text-xs opacity-75">
            <span>Stocks: {currentAlert.stocks.join(', ')}</span>
            <span>{getTimeAgo(currentAlert.timestamp)}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {alerts.length > 1 && (
            <div className="flex gap-1">
              {alerts.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full ${
                    index === currentAlertIndex ? 'bg-white' : 'bg-white bg-opacity-40'
                  }`}
                />
              ))}
            </div>
          )}
          
          <button
            onClick={() => onDismiss(currentAlert.id)}
            className="p-1 hover:bg-white hover:bg-opacity-20 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
