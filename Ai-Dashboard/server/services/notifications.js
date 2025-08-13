const nodemailer = require('nodemailer');
const axios = require('axios');

class NotificationService {
  constructor() {
    this.emailTransporter = null;
    this.slackWebhookUrl = process.env.SLACK_WEBHOOK_URL;
    this.adminEmails = process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',') : [];
    
    this.initializeEmailTransporter();
  }

  initializeEmailTransporter() {
    try {
      if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        this.emailTransporter = nodemailer.createTransporter({
          host: process.env.SMTP_HOST,
          port: process.env.SMTP_PORT || 587,
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        });
        
        console.log('✅ Email transporter initialized');
      } else if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
        // Gmail setup
        this.emailTransporter = nodemailer.createTransporter({
          service: 'gmail',
          auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_APP_PASSWORD
          }
        });
        
        console.log('✅ Gmail transporter initialized');
      } else {
        console.warn('⚠️ No email configuration found, email notifications disabled');
      }
    } catch (error) {
      console.error('❌ Failed to initialize email transporter:', error);
    }
  }

  async sendNotification(type, data, options = {}) {
    try {
      switch (type) {
        case 'email':
          return await this.sendEmailNotification(data, options);
        case 'slack':
          return await this.sendSlackNotification(data, options);
        case 'push':
          return await this.sendPushNotification(data, options);
        default:
          throw new Error(`Unsupported notification type: ${type}`);
      }
    } catch (error) {
      console.error(`❌ Failed to send ${type} notification:`, error);
      throw error;
    }
  }

  async sendEmailNotification(data, options = {}) {
    if (!this.emailTransporter) {
      throw new Error('Email transporter not configured');
    }

    const { recipients = 'users', customSubject, customMessage } = options;
    
    // Determine recipients
    let toEmails = [];
    if (recipients === 'admins') {
      toEmails = this.adminEmails;
    } else if (Array.isArray(recipients)) {
      toEmails = recipients;
    } else {
      // Default to admin emails for system notifications
      toEmails = this.adminEmails;
    }

    if (toEmails.length === 0) {
      throw new Error('No recipient emails configured');
    }

    // Build email content
    const emailContent = this.buildEmailContent(data, customSubject, customMessage);
    
    // Send email
    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@dailyinsights.com',
      to: toEmails.join(', '),
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text
    };

    const result = await this.emailTransporter.sendMail(mailOptions);
    
    console.log(`✅ Email notification sent to ${toEmails.length} recipients`);
    return {
      success: true,
      messageId: result.messageId,
      recipients: toEmails
    };
  }

  async sendSlackNotification(data, options = {}) {
    if (!this.slackWebhookUrl) {
      console.warn('⚠️ Slack webhook not configured, skipping Slack notification');
      return { success: false, reason: 'Slack not configured' };
    }

    try {
      const slackMessage = this.buildSlackMessage(data);
      
      const response = await axios.post(this.slackWebhookUrl, slackMessage, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      if (response.status === 200) {
        console.log('✅ Slack notification sent successfully');
        return { success: true };
      } else {
        throw new Error(`Slack API returned status ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Slack notification failed:', error.message);
      throw new Error(`Slack notification failed: ${error.message}`);
    }
  }

  async sendPushNotification(data, options = {}) {
    // This would integrate with push notification services like Firebase Cloud Messaging
    // For now, we'll just log the attempt
    console.log('📱 Push notification requested:', data.title);
    return { success: true, message: 'Push notifications not yet implemented' };
  }

  buildEmailContent(data, customSubject, customMessage) {
    const subject = customSubject || data.title || 'Daily Insights Notification';
    
    let html = '';
    let text = '';

    switch (data.type) {
      case 'daily_insight':
        html = this.buildDailyInsightEmail(data);
        text = this.buildDailyInsightText(data);
        break;
      case 'error':
        html = this.buildErrorEmail(data);
        text = this.buildErrorText(data);
        break;
      default:
        html = this.buildGenericEmail(data);
        text = this.buildGenericText(data);
    }

    return { subject, html, text };
  }

  buildDailyInsightEmail(data) {
    const sentimentEmoji = {
      positive: '😊',
      negative: '😔',
      neutral: '😐',
      mixed: '🤔'
    };

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .insight-card { background: white; padding: 20px; margin: 20px 0; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .sentiment { display: inline-block; padding: 5px 15px; border-radius: 20px; font-weight: bold; }
          .sentiment.positive { background: #d4edda; color: #155724; }
          .sentiment.negative { background: #f8d7da; color: #721c24; }
          .sentiment.neutral { background: #d1ecf1; color: #0c5460; }
          .sentiment.mixed { background: #fff3cd; color: #856404; }
          .key-points { background: #e9ecef; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .key-points ul { margin: 0; padding-left: 20px; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚀 Daily Insights Dashboard</h1>
            <p>Your AI-powered daily summary is ready!</p>
          </div>
          
          <div class="content">
            <div class="insight-card">
              <h2>${data.title}</h2>
              <p><strong>Date:</strong> ${data.message}</p>
              
              <div class="sentiment ${data.data.sentiment}">
                ${sentimentEmoji[data.data.sentiment] || '😐'} ${data.data.sentiment.charAt(0).toUpperCase() + data.data.sentiment.slice(1)} Sentiment
              </div>
              
              <h3>Summary</h3>
              <p>${data.data.summary}</p>
              
              <div class="key-points">
                <h4>Key Points</h4>
                <ul>
                  ${data.data.categories.map(cat => `<li>${cat}</li>`).join('')}
                </ul>
              </div>
              
              <p><strong>Categories:</strong> ${data.data.categories.join(', ')}</p>
            </div>
            
            <div class="footer">
              <p>Generated by AI • Daily Insights Dashboard</p>
              <p>View full dashboard: <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}">Open Dashboard</a></p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  buildDailyInsightText(data) {
    return `
Daily Insights Dashboard - ${data.title}

${data.message}

Summary: ${data.data.summary}

Key Points:
${data.data.categories.map(cat => `• ${cat}`).join('\n')}

Categories: ${data.data.categories.join(', ')}
Sentiment: ${data.data.sentiment}

View full dashboard: ${process.env.CLIENT_URL || 'http://localhost:3000'}

Generated by AI • Daily Insights Dashboard
    `.trim();
  }

  buildErrorEmail(data) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc3545; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .error-details { background: #f8d7da; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>❌ System Error Alert</h1>
            <p>Daily Insights Generation Failed</p>
          </div>
          
          <div class="content">
            <h2>${data.title}</h2>
            <p>${data.message}</p>
            
            <div class="error-details">
              <h3>Error Details</h3>
              <p><strong>Error:</strong> ${data.data.error}</p>
              <p><strong>Timestamp:</strong> ${data.data.timestamp}</p>
              <p><strong>Stack Trace:</strong></p>
              <pre style="background: white; padding: 10px; border-radius: 5px; overflow-x: auto;">${data.data.stack}</pre>
            </div>
            
            <div class="footer">
              <p>This is an automated error notification from Daily Insights Dashboard</p>
              <p>Please investigate and resolve the issue promptly.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  buildErrorText(data) {
    return `
System Error Alert - ${data.title}

${data.message}

Error Details:
Error: ${data.data.error}
Timestamp: ${data.data.timestamp}
Stack Trace: ${data.data.stack}

This is an automated error notification from Daily Insights Dashboard.
Please investigate and resolve the issue promptly.
    `.trim();
  }

  buildGenericEmail(data) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #007bff; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📢 Notification</h1>
          </div>
          
          <div class="content">
            <h2>${data.title}</h2>
            <p>${data.message}</p>
            
            <div class="footer">
              <p>Daily Insights Dashboard</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  buildGenericText(data) {
    return `
Notification - ${data.title}

${data.message}

Daily Insights Dashboard
    `.trim();
  }

  buildSlackMessage(data) {
    const blocks = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: data.title,
          emoji: true
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: data.message
        }
      }
    ];

    // Add specific blocks based on notification type
    if (data.type === 'daily_insight') {
      blocks.push(
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Sentiment:* ${data.data.sentiment}`
            },
            {
              type: 'mrkdwn',
              text: `*Categories:* ${data.data.categories.join(', ')}`
            }
          ]
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Summary:* ${data.data.summary}`
          }
        }
      );
    } else if (data.type === 'error') {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Error:* ${data.data.error}\n*Timestamp:* ${data.data.timestamp}`
        }
      });
    }

    // Add action button
    blocks.push({
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: 'View Dashboard',
            emoji: true
          },
          url: process.env.CLIENT_URL || 'http://localhost:3000',
          style: 'primary'
        }
      ]
    });

    return {
      text: data.title,
      blocks
    };
  }

  // Test email configuration
  async testEmailConfiguration() {
    if (!this.emailTransporter) {
      throw new Error('Email transporter not configured');
    }

    try {
      await this.emailTransporter.verify();
      return { success: true, message: 'Email configuration is valid' };
    } catch (error) {
      throw new Error(`Email configuration test failed: ${error.message}`);
    }
  }

  // Get notification statistics
  getNotificationStats() {
    return {
      emailConfigured: !!this.emailTransporter,
      slackConfigured: !!this.slackWebhookUrl,
      adminEmails: this.adminEmails.length,
      pushConfigured: false // Not implemented yet
    };
  }
}

module.exports = new NotificationService();
