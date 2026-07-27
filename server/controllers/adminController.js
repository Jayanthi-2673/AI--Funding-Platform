const User = require('../models/User');
const Startup = require('../models/Startup');
const Evaluation = require('../models/Evaluation');
const GovernmentScheme = require('../models/GovernmentScheme');
const Incubator = require('../models/Incubator');

// @desc    Get system-wide stats
// @route   GET /api/admin/stats
// @access  Private (Admin role)
exports.getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const startupsCount = await Startup.countDocuments();
    const evaluationsCount = await Evaluation.countDocuments();
    const schemesCount = await GovernmentScheme.countDocuments();
    const incubatorsCount = await Incubator.countDocuments();

    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        startupsCount,
        evaluationsCount,
        schemesCount,
        incubatorsCount,
        usersByRole
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users list
// @route   GET /api/admin/users
// @access  Private (Admin role)
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password');
    res.status(200).json({
      success: true,
      users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new government scheme
// @route   POST /api/admin/schemes
// @access  Private (Admin, Government role)
exports.createScheme = async (req, res, next) => {
  try {
    const scheme = await GovernmentScheme.create(req.body);
    res.status(201).json({
      success: true,
      scheme
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new incubator listing
// @route   POST /api/admin/incubators
// @access  Private (Admin, Incubator role)
exports.createIncubator = async (req, res, next) => {
  try {
    const incubator = await Incubator.create(req.body);
    res.status(201).json({
      success: true,
      incubator
    });
  } catch (error) {
    next(error);
  }
};
