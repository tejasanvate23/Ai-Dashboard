# 🚀 Daily Insights Dashboard - Setup Guide

This guide will walk you through setting up the complete Daily Insights Dashboard project, from development to production deployment.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ and npm
- **MongoDB** 6.0+ (or Docker)
- **Git** for version control
- **n8n** (optional, for workflow automation)
- **API Keys** for external services

## 🛠️ Installation Steps

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd daily-insights-dashboard
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install

# Return to root
cd ..
```

### 3. Environment Configuration

Copy the environment template and configure your API keys:

```bash
cp env.example .env
```

Edit `.env` with your actual API keys and configuration:

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/daily-insights

# External API Keys
NEWS_API_KEY=your_news_api_key
TWITTER_BEARER_TOKEN=your_twitter_token
WEATHER_API_KEY=your_weather_api_key

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

### 4. Database Setup

#### Option A: Local MongoDB

```bash
# Start MongoDB service
sudo systemctl start mongod

# Create database and user
mongosh
use daily-insights
db.createUser({
  user: "dashboard_user",
  pwd: "secure_password",
  roles: ["readWrite"]
})
```

#### Option B: Docker MongoDB

```bash
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password123 \
  mongo:7.0
```

### 5. Start Development Servers

```bash
# Start both frontend and backend
npm run dev

# Or start individually:
npm run server    # Backend on port 5000
npm run client    # Frontend on port 3000
```

## 🚀 Production Deployment

### Option 1: Docker Compose (Recommended)

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Option 2: Manual Deployment

#### Backend Deployment

```bash
cd server
npm run build
NODE_ENV=production npm start
```

#### Frontend Deployment

```bash
cd client
npm run build
# Deploy the 'dist' folder to your web server
```

## 🔧 Configuration Details

### API Endpoints

The backend provides the following API endpoints:

- `GET /api/insights` - Fetch insights with pagination
- `GET /api/insights/latest` - Get latest insights
- `GET /api/insights/today` - Get today's insights
- `POST /api/insights` - Create new insight (admin only)
- `GET /api/data/sources` - Check data source status
- `GET /api/data/quality` - Get data quality metrics

### n8n Workflow Setup

1. **Install n8n** (if not using Docker):
   ```bash
   npm install -g n8n
   n8n start
   ```

2. **Import the workflow**:
   - Open n8n at `http://localhost:5678`
   - Import `n8n-workflows/daily-insights.json`
   - Configure your API credentials
   - Set the daily trigger time (default: 9:00 AM)

3. **Configure environment variables** in n8n:
   - `API_BASE_URL`: Your backend API URL
   - `API_TOKEN`: Your authentication token
   - `SLACK_WEBHOOK_URL`: Slack webhook for notifications

### Data Sources Configuration

#### News API
- Sign up at [newsapi.org](https://newsapi.org)
- Get your API key
- Add to `.env` as `NEWS_API_KEY`

#### Twitter API
- Apply for Twitter Developer access
- Create an app and get bearer token
- Add to `.env` as `TWITTER_BEARER_TOKEN`

#### Weather API
- Sign up at [OpenWeatherMap](https://openweathermap.org/api)
- Get your API key
- Add to `.env` as `WEATHER_API_KEY`

## 📊 Dashboard Features

### Core Functionality
- **AI-Generated Insights**: Daily summaries using OpenAI GPT
- **Multi-Source Data**: News, Twitter trends, weather
- **Real-time Updates**: Live data refresh and notifications
- **Responsive Design**: Works on all devices
- **Dark/Light Theme**: User preference management

### Advanced Features
- **Automated Workflows**: n8n-powered data processing
- **Email Notifications**: Daily insight summaries
- **Slack Integration**: Real-time updates
- **Data Analytics**: Charts and trend analysis
- **User Management**: Role-based access control

## 🔍 Monitoring and Maintenance

### Health Checks
- Backend: `http://localhost:5000/health`
- Frontend: `http://localhost:3000`
- n8n: `http://localhost:5678/healthz`

### Logs
```bash
# Backend logs
docker-compose logs -f backend

# Frontend logs
docker-compose logs -f frontend

# n8n logs
docker-compose logs -f n8n
```

### Database Maintenance
```bash
# Connect to MongoDB
mongosh "mongodb://admin:password123@localhost:27017/daily-insights?authSource=admin"

# Check collections
show collections

# View insights
db.insights.find().sort({date: -1}).limit(5)
```

## 🚨 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Failed
```bash
# Check MongoDB status
sudo systemctl status mongod

# Restart MongoDB
sudo systemctl restart mongod
```

#### 2. API Rate Limits
- Check your API key quotas
- Implement proper rate limiting
- Use mock data for development

#### 3. OpenAI API Errors
- Verify your API key is valid
- Check your OpenAI account balance
- Ensure proper error handling in the code

#### 4. n8n Workflow Issues
- Check n8n logs for errors
- Verify API endpoints are accessible
- Test individual workflow nodes

### Performance Optimization

1. **Database Indexing**:
   ```javascript
   // Ensure proper indexes exist
   db.insights.createIndex({ date: -1 })
   db.insights.createIndex({ categories: 1 })
   ```

2. **Caching**:
   - Implement Redis for session storage
   - Cache frequently accessed data
   - Use CDN for static assets

3. **API Optimization**:
   - Implement pagination
   - Use compression middleware
   - Optimize database queries

## 🔐 Security Considerations

### Production Security
- Change default passwords
- Use strong JWT secrets
- Enable HTTPS
- Implement rate limiting
- Regular security updates

### API Security
- Validate all inputs
- Sanitize user data
- Implement proper authentication
- Use environment variables for secrets

## 📈 Scaling Considerations

### Horizontal Scaling
- Use load balancers
- Implement database sharding
- Use microservices architecture
- Implement caching layers

### Performance Monitoring
- Use Prometheus + Grafana
- Monitor API response times
- Track database performance
- Monitor resource usage

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the n8n workflow configuration
- Check the troubleshooting section

## 🎯 Next Steps

After successful setup:

1. **Customize the dashboard** to match your brand
2. **Add more data sources** as needed
3. **Implement user authentication** for production
4. **Set up monitoring and alerting**
5. **Configure backup strategies**
6. **Plan for scaling** as usage grows

---

**Happy coding! 🚀**

Your Daily Insights Dashboard is now ready to provide AI-powered insights and analytics.
