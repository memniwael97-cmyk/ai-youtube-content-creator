const openRouter = require('./openrouterService');

/**
 * AI Content Generation Service
 * Prompts and logic for each YouTube content type
 */
class AIService {
  /**
   * Generate 20 SEO-optimized YouTube titles
   */
  async generateTitles(subject, model) {
    const prompt = `You are a YouTube SEO expert. Generate exactly 20 YouTube video titles for the topic: "${subject}".

Return ONLY valid JSON in this exact format:
{
  "titles": [
    {
      "title": "Title text here",
      "seoScore": 85,
      "viralityScore": 72,
      "reasoning": "Brief explanation"
    }
  ]
}

Requirements:
- Titles should be 50-70 characters
- Mix of curiosity, value, and SEO keywords
- seoScore and viralityScore are 0-100
- Include power words and numbers where appropriate`;

    const result = await openRouter.chat({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      maxTokens: 4096,
    });

    return {
      ...openRouter.parseJSON(result.content),
      tokensUsed: result.tokensUsed,
      model: result.model,
    };
  }

  /**
   * Generate complete video script
   */
  async generateScript(subject, duration, model) {
    const prompt = `You are a professional YouTube scriptwriter. Create a complete video script for:
Topic: "${subject}"
Duration: ${duration} minutes

Return ONLY valid JSON:
{
  "hook": "Attention-grabbing opening (first 5 seconds)",
  "introduction": "Intro paragraph welcoming viewers",
  "body": [
    {
      "section": "Section title",
      "content": "Script content for this section",
      "duration": "2 min"
    }
  ],
  "conclusion": "Wrap-up paragraph",
  "callToAction": "Subscribe, like, comment CTA"
}

Make it engaging, conversational, and optimized for retention.`;

    const result = await openRouter.chat({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      maxTokens: 6000,
    });

    return {
      ...openRouter.parseJSON(result.content),
      tokensUsed: result.tokensUsed,
      model: result.model,
    };
  }

  /**
   * Generate SEO description with hashtags and tags
   */
  async generateDescription(subject, model) {
    const prompt = `You are a YouTube SEO specialist. Create optimized metadata for: "${subject}"

Return ONLY valid JSON:
{
  "description": "Full YouTube description (500-1000 chars) with timestamps placeholder, links section, and SEO keywords naturally integrated",
  "hashtags": ["#hashtag1", "#hashtag2"],
  "tags": ["tag1", "tag2", "tag3"],
  "keywords": ["primary keyword", "secondary keyword"]
}

Include 15-20 relevant hashtags and 20-30 tags.`;

    const result = await openRouter.chat({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.6,
      maxTokens: 3000,
    });

    return {
      ...openRouter.parseJSON(result.content),
      tokensUsed: result.tokensUsed,
      model: result.model,
    };
  }

  /**
   * Generate thumbnail ideas
   */
  async generateThumbnails(subject, model) {
    const prompt = `You are a YouTube thumbnail design expert. Create 10 thumbnail concepts for: "${subject}"

Return ONLY valid JSON:
{
  "ideas": [
    {
      "concept": "Visual concept description",
      "textOverlay": "Bold text on thumbnail",
      "colors": ["#hex1", "#hex2", "#hex3"],
      "style": "Style description (e.g., contrast, emotion)",
      "ctrPotential": 85
    }
  ]
}

Focus on high CTR designs with bold colors and readable text.`;

    const result = await openRouter.chat({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.85,
      maxTokens: 4000,
    });

    return {
      ...openRouter.parseJSON(result.content),
      tokensUsed: result.tokensUsed,
      model: result.model,
    };
  }

  /**
   * Generate video hooks
   */
  async generateHooks(subject, model) {
    const prompt = `Create 10 powerful YouTube video hooks (first 5-15 seconds) for: "${subject}"

Return ONLY valid JSON:
{
  "hooks": [
    {
      "text": "Hook script text",
      "type": "question|statistic|story|controversy|promise",
      "retentionScore": 90
    }
  ]
}`;

    const result = await openRouter.chat({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.9,
      maxTokens: 3000,
    });

    return {
      ...openRouter.parseJSON(result.content),
      tokensUsed: result.tokensUsed,
      model: result.model,
    };
  }

  /**
   * Generate video plan/outline
   */
  async generateVideoPlan(subject, model) {
    const prompt = `Create a detailed YouTube video plan for: "${subject}"

Return ONLY valid JSON:
{
  "title": "Suggested video title",
  "targetAudience": "Audience description",
  "estimatedDuration": "10-15 min",
  "sections": [
    {
      "title": "Section name",
      "keyPoints": ["point1", "point2"],
      "duration": "2 min",
      "bRollSuggestions": ["visual idea"]
    }
  ],
  "seoKeywords": ["keyword1", "keyword2"]
}`;

    const result = await openRouter.chat({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      maxTokens: 4000,
    });

    return {
      ...openRouter.parseJSON(result.content),
      tokensUsed: result.tokensUsed,
      model: result.model,
    };
  }

  /**
   * Analyze markdown content and generate YouTube content
   */
  async analyzeMarkdown(content, action, model) {
    const actionPrompts = {
      summarize: `Summarize this markdown content in 3-5 bullet points for a YouTube creator:\n\n${content}`,
      script: `Based on this markdown content, create a complete YouTube video script. Return JSON with hook, introduction, body (array of sections), conclusion, callToAction:\n\n${content}`,
      title: `Based on this markdown content, generate 10 SEO YouTube titles. Return JSON with titles array (title, seoScore, viralityScore):\n\n${content}`,
      description: `Based on this markdown content, create YouTube description, hashtags, tags, keywords. Return JSON:\n\n${content}`,
      full: `Based on this markdown content, generate complete YouTube package. Return JSON with: summary, titles (5), script (hook, intro, body, conclusion, cta), description, hashtags, tags, thumbnailIdeas (3):\n\n${content}`,
    };

    const prompt = actionPrompts[action] || actionPrompts.full;

    const result = await openRouter.chat({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      maxTokens: 8000,
    });

    return {
      ...openRouter.parseJSON(result.content),
      tokensUsed: result.tokensUsed,
      model: result.model,
    };
  }
}

module.exports = new AIService();
