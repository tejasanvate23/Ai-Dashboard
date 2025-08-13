const OpenAI = require('openai');

class OpenAIService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      maxRetries: 3,
      timeout: 60000 // 60 seconds
    });
    
    this.model = process.env.OPENAI_MODEL || 'gpt-4';
    this.maxTokens = 1000;
    this.temperature = 0.7;
  }

  async generateInsight(data) {
    try {
      const startTime = Date.now();
      
      // Prepare the prompt based on available data
      const prompt = this.buildPrompt(data);
      
      console.log('🤖 Generating AI insight with prompt length:', prompt.length);
      
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: `You are an expert analyst who creates concise, insightful daily summaries. 
            Focus on the most important trends and developments. 
            Be objective, factual, and engaging. 
            Structure your response as a JSON object with: summary, keyPoints (array), sentiment, and categories (array).`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        response_format: { type: "json_object" }
      });

      const processingTime = Date.now() - startTime;
      const response = completion.choices[0].message.content;
      
      console.log('✅ AI insight generated successfully');
      
      // Parse the JSON response
      let insightData;
      try {
        insightData = JSON.parse(response);
      } catch (parseError) {
        console.error('❌ Failed to parse AI response as JSON:', parseError);
        // Fallback to text processing
        insightData = this.processTextResponse(response);
      }

      // Validate and structure the insight
      const structuredInsight = this.structureInsight(insightData, data, processingTime);
      
      return {
        success: true,
        data: structuredInsight,
        metadata: {
          processingTime,
          tokensUsed: completion.usage?.total_tokens || 0,
          model: this.model,
          version: '1.0'
        }
      };

    } catch (error) {
      console.error('❌ OpenAI API error:', error);
      
      // Handle specific OpenAI errors
      if (error.code === 'insufficient_quota') {
        throw new Error('OpenAI API quota exceeded. Please check your billing.');
      }
      
      if (error.code === 'rate_limit_exceeded') {
        throw new Error('OpenAI API rate limit exceeded. Please try again later.');
      }
      
      if (error.code === 'invalid_api_key') {
        throw new Error('Invalid OpenAI API key. Please check your configuration.');
      }
      
      throw new Error(`AI insight generation failed: ${error.message}`);
    }
  }

  buildPrompt(data) {
    let prompt = 'Based on the following data, create a comprehensive daily insight summary:\n\n';
    
    // Add news data
    if (data.news && data.news.length > 0) {
      prompt += '📰 NEWS:\n';
      data.news.slice(0, 5).forEach((article, index) => {
        prompt += `${index + 1}. ${article.title} (${article.source})\n`;
      });
      prompt += '\n';
    }
    
    // Add Twitter trends
    if (data.twitter && data.twitter.length > 0) {
      prompt += '🐦 TWITTER TRENDS:\n';
      data.twitter.slice(0, 5).forEach((tweet, index) => {
        prompt += `${index + 1}. ${tweet.text} - @${tweet.author} (${tweet.retweets} RTs, ${tweet.likes} likes)\n`;
      });
      prompt += '\n';
    }
    
    // Add weather data
    if (data.weather) {
      prompt += '🌤️ WEATHER:\n';
      prompt += `Location: ${data.weather.location}\n`;
      prompt += `Temperature: ${data.weather.temperature}°C\n`;
      prompt += `Condition: ${data.weather.condition}\n`;
      prompt += `Humidity: ${data.weather.humidity}%\n\n`;
    }
    
    prompt += `Please analyze this data and provide:
    1. A concise summary (150-200 words)
    2. 3-5 key points
    3. Overall sentiment (positive/negative/neutral/mixed)
    4. Relevant categories (technology/business/politics/health/entertainment/sports/weather/trends)
    
    Focus on the most significant developments and their potential impact.`;
    
    return prompt;
  }

  processTextResponse(response) {
    // Fallback processing for non-JSON responses
    const lines = response.split('\n').filter(line => line.trim());
    
    let summary = '';
    let keyPoints = [];
    let sentiment = 'neutral';
    let categories = ['trends'];
    
    for (const line of lines) {
      if (line.toLowerCase().includes('summary') || line.toLowerCase().includes('overview')) {
        summary = line.replace(/summary|overview|:/gi, '').trim();
      } else if (line.toLowerCase().includes('key point') || line.toLowerCase().includes('takeaway')) {
        const point = line.replace(/key point|takeaway|:/gi, '').trim();
        if (point) keyPoints.push(point);
      } else if (line.toLowerCase().includes('sentiment')) {
        const sent = line.replace(/sentiment|:/gi, '').trim().toLowerCase();
        if (['positive', 'negative', 'neutral', 'mixed'].includes(sent)) {
          sentiment = sent;
        }
      } else if (line.toLowerCase().includes('category') || line.toLowerCase().includes('topic')) {
        const cats = line.replace(/category|topic|:/gi, '').trim().toLowerCase();
        if (cats) {
          categories = cats.split(',').map(cat => cat.trim());
        }
      }
    }
    
    // If no structured data found, use the entire response as summary
    if (!summary && response.length > 0) {
      summary = response.substring(0, 200) + (response.length > 200 ? '...' : '');
    }
    
    return {
      summary: summary || 'AI-generated daily insight summary',
      keyPoints: keyPoints.length > 0 ? keyPoints : ['Data analysis completed', 'Trends identified', 'Insights generated'],
      sentiment,
      categories
    };
  }

  structureInsight(aiData, sourceData, processingTime) {
    return {
      summary: aiData.summary || 'Daily insight summary',
      keyPoints: aiData.keyPoints || [],
      sentiment: aiData.sentiment || 'neutral',
      confidence: 0.8,
      sources: {
        news: sourceData.news || [],
        twitter: sourceData.twitter || [],
        weather: sourceData.weather || null
      },
      categories: aiData.categories || ['trends'],
      tags: aiData.categories || ['trends'],
      metadata: {
        processingTime,
        model: this.model,
        version: '1.0'
      },
      status: 'published'
    };
  }

  async analyzeSentiment(text) {
    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Analyze the sentiment of the following text. Respond with only: positive, negative, neutral, or mixed.'
          },
          {
            role: 'user',
            content: text
          }
        ],
        max_tokens: 10,
        temperature: 0.1
      });

      return completion.choices[0].message.content.trim().toLowerCase();
    } catch (error) {
      console.error('Sentiment analysis failed:', error);
      return 'neutral';
    }
  }

  async extractKeyPoints(text) {
    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Extract 3-5 key points from the following text. Respond with a JSON array of strings.'
          },
          {
            role: 'user',
            content: text
          }
        ],
        max_tokens: 200,
        temperature: 0.3,
        response_format: { type: "json_object" }
      });

      const response = completion.choices[0].message.content;
      const parsed = JSON.parse(response);
      return parsed.keyPoints || parsed.points || [];
    } catch (error) {
      console.error('Key points extraction failed:', error);
      return [];
    }
  }
}

module.exports = new OpenAIService();
