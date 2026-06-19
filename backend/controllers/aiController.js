const fs = require('fs').promises;
const aiService = require('../services/aiService');
const openRouter = require('../services/openrouterService');
const Generation = require('../models/Generation');
const User = require('../models/User');

/**
 * Save generation to database and increment user count
 */
const saveGeneration = async (userId, type, input, output, model, tokensUsed) => {
  const generation = await Generation.create({
    user: userId,
    type,
    input,
    output,
    model,
    tokensUsed,
  });

  await User.findByIdAndUpdate(userId, { $inc: { generationCount: 1 } });

  return generation;
};

/**
 * Generate YouTube titles
 */
exports.generateTitles = async (req, res, next) => {
  try {
    const { subject } = req.body;
    const model = req.body.model || req.user.preferredModel;

    if (!subject?.trim()) {
      return res.status(400).json({ success: false, message: 'Subject is required.' });
    }

    const result = await aiService.generateTitles(subject.trim(), model);
    await saveGeneration(req.user._id, 'title', { subject }, result, result.model, result.tokensUsed);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate video script
 */
exports.generateScript = async (req, res, next) => {
  try {
    const { subject, duration } = req.body;
    const model = req.body.model || req.user.preferredModel;

    if (!subject?.trim()) {
      return res.status(400).json({ success: false, message: 'Subject is required.' });
    }

    const result = await aiService.generateScript(subject.trim(), duration || 10, model);
    await saveGeneration(
      req.user._id,
      'script',
      { subject, duration },
      result,
      result.model,
      result.tokensUsed
    );

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate YouTube description
 */
exports.generateDescription = async (req, res, next) => {
  try {
    const { subject } = req.body;
    const model = req.body.model || req.user.preferredModel;

    if (!subject?.trim()) {
      return res.status(400).json({ success: false, message: 'Subject is required.' });
    }

    const result = await aiService.generateDescription(subject.trim(), model);
    await saveGeneration(req.user._id, 'description', { subject }, result, result.model, result.tokensUsed);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate thumbnail ideas
 */
exports.generateThumbnails = async (req, res, next) => {
  try {
    const { subject } = req.body;
    const model = req.body.model || req.user.preferredModel;

    if (!subject?.trim()) {
      return res.status(400).json({ success: false, message: 'Subject is required.' });
    }

    const result = await aiService.generateThumbnails(subject.trim(), model);
    await saveGeneration(req.user._id, 'thumbnail', { subject }, result, result.model, result.tokensUsed);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate video hooks
 */
exports.generateHooks = async (req, res, next) => {
  try {
    const { subject } = req.body;
    const model = req.body.model || req.user.preferredModel;

    if (!subject?.trim()) {
      return res.status(400).json({ success: false, message: 'Subject is required.' });
    }

    const result = await aiService.generateHooks(subject.trim(), model);
    await saveGeneration(req.user._id, 'hook', { subject }, result, result.model, result.tokensUsed);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate video plan
 */
exports.generateVideoPlan = async (req, res, next) => {
  try {
    const { subject } = req.body;
    const model = req.body.model || req.user.preferredModel;

    if (!subject?.trim()) {
      return res.status(400).json({ success: false, message: 'Subject is required.' });
    }

    const result = await aiService.generateVideoPlan(subject.trim(), model);
    await saveGeneration(req.user._id, 'video-plan', { subject }, result, result.model, result.tokensUsed);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * Upload and analyze markdown file
 */
exports.analyzeMarkdown = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    const { action = 'full' } = req.body;
    const model = req.body.model || req.user.preferredModel;

    const content = await fs.readFile(req.file.path, 'utf-8');

    if (!content.trim()) {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ success: false, message: 'File is empty.' });
    }

    const result = await aiService.analyzeMarkdown(content, action, model);

    await saveGeneration(
      req.user._id,
      'markdown',
      { filename: req.file.originalname, action, contentLength: content.length },
      result,
      result.model,
      result.tokensUsed
    );

    // Clean up uploaded file
    await fs.unlink(req.file.path).catch(() => {});

    res.json({
      success: true,
      data: {
        ...result,
        fileInfo: {
          name: req.file.originalname,
          size: req.file.size,
          contentPreview: content.substring(0, 500) + (content.length > 500 ? '...' : ''),
        },
      },
    });
  } catch (error) {
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(() => {});
    }
    next(error);
  }
};

/**
 * Read markdown content without AI (preview)
 */
exports.readMarkdown = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    const content = await fs.readFile(req.file.path, 'utf-8');
    await fs.unlink(req.file.path).catch(() => {});

    res.json({
      success: true,
      data: {
        filename: req.file.originalname,
        content,
        wordCount: content.split(/\s+/).filter(Boolean).length,
        charCount: content.length,
      },
    });
  } catch (error) {
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(() => {});
    }
    next(error);
  }
};

/**
 * Get available AI models
 */
exports.getModels = async (req, res) => {
  res.json({
    success: true,
    models: openRouter.getAvailableModels(),
    configured: openRouter.isConfigured(),
  });
};
