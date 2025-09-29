# 📈 Live Stock Dashboard

A beautiful, real-time stock dashboard built with **React + TypeScript + Vite** that identifies stocks susceptible to rise due to market events like acquisitions, mergers, leaks, and other significant corporate developments.

## 🚀 Features

- **Real-time Updates**: Live stock prices and market data every 3 seconds
- **Event Detection**: Identifies high-potential stocks based on:
  - 🤝 Acquisitions & Mergers
  - 📈 Earnings beats
  - 🔥 Leaks & Rumors (with confidence scoring)
  - ✅ FDA Approvals
  - 📰 Strategic partnerships
  - 💰 Analyst upgrades
  - And more...

- **Smart Scoring System**: Proprietary algorithm calculates "Rise Score" (0-100%)
- **Beautiful UI**: Modern design with Tailwind CSS
- **Live Alerts**: Real-time notifications for market opportunities
- **Advanced Filtering**: Filter by rise score, event types, confidence levels
- **Mobile Responsive**: Works perfectly on all devices

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite (lightning fast)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Real-time**: WebSocket-like updates via polling

## 🚀 Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser**:
   Navigate to `http://localhost:3000`

## 📊 Dashboard Sections

### 🎯 Top Opportunities
Stocks with rise scores ≥ 70% - highest potential for growth

### 🔥 Leaks & Rumors  
Early intelligence on potential market-moving events

### 📊 All Stocks
Complete watchlist with filtering and search capabilities

### 🚨 Live Alerts
Real-time notifications for critical market developments

## 🔧 Configuration

The dashboard currently uses mock data for demonstration. To connect to real APIs:

1. **Replace mock service** in `src/services/stockService.ts`
2. **Add API keys** for services like:
   - Alpha Vantage
   - Yahoo Finance API
   - News APIs (NewsAPI, Bloomberg)

## 📱 Screenshots

The dashboard features:
- Clean, professional design
- Real-time price updates with color-coded changes
- Event cards with impact scoring
- Risk level indicators
- Confidence metrics for predictions
- Interactive filtering system

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm run build
# Deploy to Vercel
```

### Netlify
```bash
npm run build
# Deploy dist/ folder to Netlify
```

### Docker
```bash
# Build image
docker build -t stocks-dashboard .

# Run container
docker run -p 3000:3000 stocks-dashboard
```

## 🔮 Future Enhancements

- [ ] Real API integration
- [ ] Historical charts
- [ ] Portfolio tracking
- [ ] Email/SMS alerts
- [ ] Machine learning predictions
- [ ] Social sentiment analysis

## 📈 Why This Tech Stack?

**React + TypeScript + Vite** was chosen for:
- ⚡ **Fastest development** for production-quality apps
- 🎨 **Beautiful UX** with complete design control
- 📱 **Mobile responsive** out of the box
- 🔄 **Real-time capabilities** for live market data
- 🚀 **Easy deployment** to any platform
- 📈 **Scalable architecture** for future features

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License - feel free to use this for your own projects!

---

**Built with ❤️ for traders and investors seeking market opportunities**
