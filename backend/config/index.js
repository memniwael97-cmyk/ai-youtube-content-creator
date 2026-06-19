require('dotenv').config();

/**
 * Supported AI models via OpenRouter
 */
const AI_MODELS = {
  'openai/gpt-4o': { name: 'GPT-4o', provider: 'OpenAI' },
  'openai/gpt-4o-mini': { name: 'GPT-4o Mini', provider: 'OpenAI' },
  'anthropic/claude-3.5-sonnet': { name: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
  'anthropic/claude-3-haiku': { name: 'Claude 3 Haiku', provider: 'Anthropic' },
  'google/gemini-pro-1.5': { name: 'Gemini Pro 1.5', provider: 'Google' },
  'google/gemini-flash-1.5': { name: 'Gemini Flash 1.5', provider: 'Google' },
  'deepseek/deepseek-chat': { name: 'DeepSeek Chat', provider: 'DeepSeek' },
  'deepseek/deepseek-r1': { name: 'DeepSeek R1', provider: 'DeepSeek' },
};

module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-youtube-creator',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpiresIn: '7d',
  openRouterApiKey: process.env.OPENROUTER_API_KEY,
  defaultModel: process.env.DEFAULT_AI_MODEL || 'openai/gpt-4o-mini',
  aiModels: AI_MODELS,
  uploadDir: 'uploads',
  maxFileSize: 5 * 1024 * 1024, // 5MB
  nodeEnv: process.env.NODE_ENV || 'development',
};
