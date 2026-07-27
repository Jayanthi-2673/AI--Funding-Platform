const Startup = require('../models/Startup');
const Evaluation = require('../models/Evaluation');
const Proposal = require('../models/Proposal');
const Investor = require('../models/Investor');

// @desc    Get Investor Profile
// @route   GET /api/investor/profile
// @access  Private (Investor role)
exports.getInvestorProfile = async (req, res, next) => {
  try {
    const investor = await Investor.findOne({ user: req.user.id });
    if (!investor) {
      return res.status(404).json({ success: false, message: 'Investor profile not found' });
    }
    res.status(200).json({
      success: true,
      investor
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all startups with evaluations
// @route   GET /api/investor/startups
// @access  Private (Investor, Admin role)
exports.getStartupsForInvestor = async (req, res, next) => {
  try {
    // Find all startups
    const startups = await Startup.find({});
    
    // For each startup, find evaluation if it exists
    const startupList = [];
    for (const startup of startups) {
      const evaluation = await Evaluation.findOne({ startup: startup._id });
      const proposal = await Proposal.findOne({ startup: startup._id });
      
      startupList.push({
        _id: startup._id,
        companyName: startup.companyName,
        tagline: startup.tagline,
        industry: startup.industry,
        stage: startup.stage,
        fundingGoal: startup.fundingGoal,
        createdAt: startup.createdAt,
        evaluation: evaluation || null,
        hasProposal: !!proposal
      });
    }

    res.status(200).json({
      success: true,
      startups: startupList
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get specific startup details
// @route   GET /api/investor/startups/:id
// @access  Private (Investor, Admin role)
exports.getStartupDetailsForInvestor = async (req, res, next) => {
  try {
    const startup = await Startup.findById(req.params.id).populate('user', 'name email');
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup not found' });
    }

    const evaluation = await Evaluation.findOne({ startup: startup._id });
    const proposal = await Proposal.findOne({ startup: startup._id });

    res.status(200).json({
      success: true,
      startup,
      evaluation,
      proposal
    });
  } catch (error) {
    next(error);
  }
};
