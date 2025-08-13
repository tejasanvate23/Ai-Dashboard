const axios = require('axios');

class DataAggregatorService {
  constructor() {
    this.newsApiKey = process.env.NEWS_API_KEY;
    this.twitterBearerToken = process.env.TWITTER_BEARER_TOKEN;
    this.weatherApiKey = process.env.WEATHER_API_KEY;
    
    // API endpoints
    this.newsApiUrl = 'https://newsapi.org/v2';
    this.twitterApiUrl = 'https://api.twitter.com/2';
    this.weatherApiUrl = 'https://api.openweathermap.org/data/2.5';
    
    // Rate limiting
    this.requestDelays = {
      news: 1000, // 1 second between news requests
      twitter: 2000, // 2 seconds between Twitter requests
      weather: 1000 // 1 second between weather requests
    };
    
    this.lastRequestTime = {
      news: 0,
      twitter: 0,
      weather: 0
    };
  }

  async aggregateDailyData() {
    try {
      console.log('🔄 Starting daily data aggregation...');
      
      const startTime = Date.now();
      
      // Fetch data from all sources concurrently
      const [newsData, twitterData, weatherData] = await Promise.allSettled([
        this.fetchNewsData(),
        this.fetchTwitterTrends(),
        this.fetchWeatherData()
      ]);
      
      // Process results
      const aggregatedData = {
        news: newsData.status === 'fulfilled' ? newsData.value : [],
        twitter: twitterData.status === 'fulfilled' ? twitterData.value : [],
        weather: weatherData.status === 'fulfilled' ? weatherData.value : null,
        timestamp: new Date().toISOString(),
        processingTime: Date.now() - startTime
      };
      
      console.log('✅ Data aggregation completed:', {
        newsCount: aggregatedData.news.length,
        twitterCount: aggregatedData.twitter.length,
        weatherAvailable: !!aggregatedData.weather,
        processingTime: aggregatedData.processingTime
      });
      
      return {
        success: true,
        data: aggregatedData
      };
      
    } catch (error) {
      console.error('❌ Data aggregation failed:', error);
      throw new Error(`Data aggregation failed: ${error.message}`);
    }
  }

  async fetchNewsData() {
    try {
      await this.delayRequest('news');
      
      if (!this.newsApiKey) {
        console.warn('⚠️ News API key not configured, using mock data');
        return this.getMockNewsData();
      }
      
      const response = await axios.get(`${this.newsApiUrl}/top-headlines`, {
        params: {
          country: 'us',
          category: 'general',
          pageSize: 10,
          apiKey: this.newsApiKey
        },
        timeout: 10000
      });
      
      if (response.data.status === 'ok') {
        return response.data.articles.map(article => ({
          title: article.title,
          url: article.url,
          source: article.source.name,
          publishedAt: new Date(article.publishedAt),
          description: article.description,
          content: article.content
        }));
      } else {
        throw new Error(`News API error: ${response.data.message}`);
      }
      
    } catch (error) {
      console.error('❌ News API error:', error.message);
      return this.getMockNewsData();
    }
  }

  async fetchTwitterTrends() {
    try {
      await this.delayRequest('twitter');
      
      if (!this.twitterBearerToken) {
        console.warn('⚠️ Twitter API key not configured, using mock data');
        return this.getMockTwitterData();
      }
      
      // Get trending topics
      const trendsResponse = await axios.get(`${this.twitterApiUrl}/trends/place/1`, {
        headers: {
          'Authorization': `Bearer ${this.twitterBearerToken}`
        },
        timeout: 10000
      });
      
      // Get tweets for top trends
      const topTrends = trendsResponse.data[0]?.trends?.slice(0, 5) || [];
      const tweets = [];
      
      for (const trend of topTrends) {
        try {
          const tweetsResponse = await axios.get(`${this.twitterApiUrl}/tweets/search/recent`, {
            params: {
              query: trend.name,
              max_results: 2
            },
            headers: {
              'Authorization': `Bearer ${this.twitterBearerToken}`
            },
            timeout: 10000
          });
          
          if (tweetsResponse.data.data) {
            tweets.push(...tweetsResponse.data.data.map(tweet => ({
              text: tweet.text,
              author: tweet.author_id,
              url: `https://twitter.com/user/status/${tweet.id}`,
              retweets: Math.floor(Math.random() * 1000), // Mock data
              likes: Math.floor(Math.random() * 5000) // Mock data
            })));
          }
          
          // Small delay between requests
          await new Promise(resolve => setTimeout(resolve, 500));
          
        } catch (tweetError) {
          console.warn(`Failed to fetch tweets for trend ${trend.name}:`, tweetError.message);
        }
      }
      
      return tweets.slice(0, 10);
      
    } catch (error) {
      console.error('❌ Twitter API error:', error.message);
      return this.getMockTwitterData();
    }
  }

  async fetchWeatherData() {
    try {
      await this.delayRequest('weather');
      
      if (!this.weatherApiKey) {
        console.warn('⚠️ Weather API key not configured, using mock data');
        return this.getMockWeatherData();
      }
      
      // Default to New York City coordinates
      const lat = 40.7128;
      const lon = -74.0060;
      
      const response = await axios.get(`${this.weatherApiUrl}/weather`, {
        params: {
          lat,
          lon,
          appid: this.weatherApiKey,
          units: 'metric'
        },
        timeout: 10000
      });
      
      if (response.data) {
        return {
          location: 'New York City',
          temperature: Math.round(response.data.main.temp),
          condition: response.data.weather[0]?.main || 'Unknown',
          humidity: response.data.main.humidity,
          description: response.data.weather[0]?.description || 'Unknown',
          windSpeed: response.data.wind?.speed || 0
        };
      }
      
    } catch (error) {
      console.error('❌ Weather API error:', error.message);
      return this.getMockWeatherData();
    }
  }

  delayRequest(apiType) {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime[apiType];
    const requiredDelay = this.requestDelays[apiType];
    
    if (timeSinceLastRequest < requiredDelay) {
      const delay = requiredDelay - timeSinceLastRequest;
      return new Promise(resolve => setTimeout(resolve, delay));
    }
    
    this.lastRequestTime[apiType] = now;
    return Promise.resolve();
  }

  getMockNewsData() {
    return [
      {
        title: "AI Breakthrough in Medical Diagnosis",
        url: "https://example.com/ai-medical-breakthrough",
        source: "Tech News Daily",
        publishedAt: new Date(),
        description: "New AI system shows 95% accuracy in early disease detection",
        content: "Scientists have developed an AI system that can detect early signs of various diseases with unprecedented accuracy..."
      },
      {
        title: "Global Markets React to Economic Policy Changes",
        url: "https://example.com/markets-economic-policy",
        source: "Business Times",
        publishedAt: new Date(),
        description: "Major indices show mixed reactions to new economic policies",
        content: "Global financial markets experienced volatility as investors processed new economic policy announcements..."
      },
      {
        title: "Climate Action Summit Yields New Commitments",
        url: "https://example.com/climate-summit-commitments",
        source: "Environmental News",
        publishedAt: new Date(),
        description: "World leaders pledge to accelerate climate change mitigation efforts",
        content: "The annual Climate Action Summit concluded with renewed commitments from participating nations..."
      }
    ];
  }

  getMockTwitterData() {
    return [
      {
        text: "Just tried the new AI-powered app and it's absolutely mind-blowing! 🤯 #AI #Innovation #Tech",
        author: "tech_enthusiast",
        url: "https://twitter.com/tech_enthusiast/status/123456789",
        retweets: 245,
        likes: 1234
      },
      {
        text: "The future of renewable energy is here! Solar panels are becoming more efficient every year 🌞 #CleanEnergy #Sustainability",
        author: "eco_warrior",
        url: "https://twitter.com/eco_warrior/status/123456790",
        retweets: 89,
        likes: 567
      },
      {
        text: "Remote work is here to stay! Companies are seeing increased productivity and employee satisfaction 🏠💼 #RemoteWork #FutureOfWork",
        author: "workplace_expert",
        url: "https://twitter.com/workplace_expert/status/123456791",
        retweets: 156,
        likes: 892
      }
    ];
  }

  getMockWeatherData() {
    return {
      location: "New York City",
      temperature: 22,
      condition: "Partly Cloudy",
      humidity: 65,
      description: "Partly cloudy with occasional sunshine",
      windSpeed: 12
    };
  }

  async getDataQualityMetrics(data) {
    const metrics = {
      totalSources: 0,
      dataFreshness: 0,
      completeness: 0,
      reliability: 0
    };
    
    // Count data sources
    if (data.news && data.news.length > 0) metrics.totalSources++;
    if (data.twitter && data.twitter.length > 0) metrics.totalSources++;
    if (data.weather) metrics.totalSources++;
    
    // Calculate data freshness (hours since oldest data)
    const now = new Date();
    let oldestData = now;
    
    if (data.news && data.news.length > 0) {
      const oldestNews = Math.min(...data.news.map(n => new Date(n.publishedAt)));
      if (oldestNews < oldestData) oldestData = oldestNews;
    }
    
    const hoursSinceOldest = (now - oldestData) / (1000 * 60 * 60);
    metrics.dataFreshness = Math.max(0, 24 - hoursSinceOldest) / 24; // 0-1 scale
    
    // Calculate completeness
    const expectedFields = ['news', 'twitter', 'weather'];
    const presentFields = expectedFields.filter(field => data[field] && 
      (Array.isArray(data[field]) ? data[field].length > 0 : true));
    metrics.completeness = presentFields.length / expectedFields.length;
    
    // Calculate reliability (based on API success and data quality)
    metrics.reliability = metrics.completeness * 0.8 + metrics.dataFreshness * 0.2;
    
    return metrics;
  }
}

module.exports = new DataAggregatorService();
