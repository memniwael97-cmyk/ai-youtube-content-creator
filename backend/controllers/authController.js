const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const Generation = require('../models/Generation');
const config = require('../config');

/**
 * Generate JWT token
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
};

/**
 * Register new user
 */
exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferredModel: user.preferredModel,
        darkMode: user.darkMode,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 */
exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferredModel: user.preferredModel,
        generationCount: user.generationCount,
        darkMode: user.darkMode,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 */
exports.getProfile = async (req, res, next) => {
  try {
    res.json({ success: true, user: req.user });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user settings
 */
exports.updateSettings = async (req, res, next) => {
  try {
    const { preferredModel, darkMode, name } = req.body;
    const updates = {};

    if (preferredModel) updates.preferredModel = preferredModel;
    if (typeof darkMode === 'boolean') updates.darkMode = darkMode;
    if (name) updates.name = name;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

/**
 * Get dashboard stats
 */
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [recentGenerations, statsByType, modelUsage] = await Promise.all([
      Generation.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(10)
        .select('type model createdAt input output'),
      Generation.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
      Generation.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$model', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      success: true,
      dashboard: {
        totalGenerations: req.user.generationCount,
        recentGenerations,
        statsByType: statsByType.reduce((acc, s) => {
          acc[s._id] = s.count;
          return acc;
        }, {}),
        modelUsage: modelUsage.map((m) => ({ model: m._id, count: m.count })),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get generation history with pagination
 */
exports.getHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [generations, total] = await Promise.all([
      Generation.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Generation.countDocuments({ user: req.user._id }),
    ]);

    res.json({
      success: true,
      generations,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};
