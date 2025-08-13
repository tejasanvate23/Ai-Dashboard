# 🚀 Daily Insights Dashboard

An AI-powered dashboard that provides daily insights by aggregating data from multiple sources and generating intelligent summaries using OpenAI.

## ✨ Features

- **🤖 AI-Powered Insights**: Daily summaries generated using OpenAI GPT
- **📊 Real-time Dashboard**: Beautiful React-based interface with real-time updates
- **🔄 Automated Workflows**: n8n-powered data aggregation and processing
- **📱 Responsive Design**: Modern UI that works on all devices
- **🔔 Smart Notifications**: Email and Slack integration for daily insights
- **📈 Data Visualization**: Interactive charts and graphs for insights
- **🌐 Multi-Source Data**: News, Twitter trends, weather, and more

## 🏗️ Architecture

```
├── client/                 # React Frontend
├── server/                 # Node.js Backend
├── n8n-workflows/          # n8n Automation Workflows
├── database/               # MongoDB Schemas & Models
└── docs/                   # Documentation
```

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Chart.js
- **Backend**: Node.js, Express, MongoDB, Mongoose
- **AI**: OpenAI GPT-4 API
- **Automation**: n8n Workflows
- **APIs**: News API, Twitter API, Weather API
- **Styling**: Tailwind CSS, Framer Motion
- **Charts**: Chart.js, React-Chartjs-2

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB
- n8n instance
- OpenAI API key

### Installation

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd daily-insights-dashboard
   npm run install-all
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Fill in your API keys and configuration
   ```

3. **Start Development**
   ```bash
   npm run dev
   ```

4. **Access the Dashboard**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000
   - n8n: http://localhost:5678

## 📋 Environment Variables

```env
# OpenAI
OPENAI_API_KEY=your_openai_key

# MongoDB
MONGODB_URI=your_mongodb_uri

# APIs
NEWS_API_KEY=your_news_api_key
TWITTER_BEARER_TOKEN=your_twitter_token
WEATHER_API_KEY=your_weather_api_key

# n8n
N8N_WEBHOOK_URL=your_n8n_webhook_url

# Server
PORT=5000
NODE_ENV=development
```

## 🔧 Configuration

### n8n Workflow Setup
1. Import the workflow from `n8n-workflows/daily-insights.json`
2. Configure your API keys in n8n
3. Set up the daily trigger (cron: 0 9 * * *)
4. Test the workflow manually first

### Database Setup
1. Ensure MongoDB is running
2. The application will create collections automatically
3. Initial data will be populated on first run

## 📱 Dashboard Features

- **Daily Summary**: AI-generated insights from multiple sources
- **Trend Analysis**: Visual representation of data trends
- **Source Breakdown**: Detailed view of data sources
- **Historical Data**: Past insights and trends
- **User Preferences**: Customizable dashboard settings
- **Real-time Updates**: Live data refresh

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```bash
docker-compose up -d
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation in the `docs/` folder
- Review the n8n workflow configuration

---

**Built with ❤️ using modern web technologies**
