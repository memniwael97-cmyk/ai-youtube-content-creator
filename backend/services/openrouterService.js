const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * OpenRouter API Service
 * Handles AI model calls, error handling, quota management, and dynamic model selection
 */
class OpenRouterService {
  constructor() {
    this.baseUrl = 'https://openrouter.ai/api/v1';
    this.apiKey = config.openRouterApiKey;
    this.defaultModel = config.defaultModel;
    this.requestCount = 0;
    this.lastReset = Date.now();
    this.dailyLimit = 1000;
  }

  /**
   * Check API key availability
   */
  isConfigured() {
    return Boolean(this.apiKey && this.apiKey !== 'your_openrouter_api_key_here');
  }

  /**
   * Reset daily quota counter (24h window)
   */
  checkQuota() {
    const now = Date.now();
    if (now - this.lastReset > 24 * 60 * 60 * 1000) {
      this.requestCount = 0;
      this.lastReset = now;
    }
    if (this.requestCount >= this.dailyLimit) {
      throw new Error('Daily API quota exceeded. Please try again tomorrow.');
    }
    this.requestCount++;
  }

  /**
   * Send chat completion request to OpenRouter
   * @param {Object} options - Request options
   * @param {string} options.model - Model ID
   * @param {Array} options.messages - Chat messages
   * @param {number} options.temperature - Creativity (0-1)
   * @param {number} options.maxTokens - Max response tokens
   */
  async chat({ model, messages, temperature = 0.7, maxTokens = 4096 }) {
    if (!this.isConfigured()) {
      throw new Error('OpenRouter API key is not configured. Set OPENROUTER_API_KEY in .env');
    }

    this.checkQuota();

    const selectedModel = model || this.defaultModel;

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://ai-youtube-creator.app',
          'X-Title': 'AI YouTube Content Creator',
        },
        body: JSON.stringify({
          model: selectedModel,
          messages,
          temperature,
          max_tokens: maxTokens,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.error?.message || `API error: ${response.status}`;
        throw new Error(errorMsg);
      }

      if (!data.choices?.[0]?.message?.content) {
        throw new Error('Invalid response from AI model');
      }

      return {
        content: data.choices[0].message.content,
        model: selectedModel,
        tokensUsed: data.usage?.total_tokens || 0,
      };
    } catch (error) {
      if (error.message.includes('quota') || error.message.includes('rate')) {
        throw new Error('API rate limit reached. Please wait a moment and try again.');
      }
      throw error;
    }
  }

  /**
   * Parse JSON from AI response (handles markdown code blocks)
   */
  parseJSON(content) {
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonStr = jsonMatch ? jsonMatch[1].trim() : content.trim();
      return JSON.parse(jsonStr);
    } catch {
      return { raw: content };
    }
  }

  /**
   * Get available models list
   */
  getAvailableModels() {
    return config.aiModels;
  }
}

module.exports = new OpenRouterService();
