const Startup = require('../models/Startup');
const Evaluation = require('../models/Evaluation');
const Proposal = require('../models/Proposal');
const { evaluateStartup } = require('../ai/evaluator');
const { improveProposal } = require('../ai/proposalAI');

// @desc    Submit/Update Startup profile
// @route   POST /api/startup
// @access  Private (Startup role)
exports.submitStartup = async (req, res, next) => {
  try {
    const { id } = req.body;
    
    const startupFields = {
      user: req.user.id,
      companyName: req.body.companyName,
      tagline: req.body.tagline,
      industry: req.body.industry,
      stage: req.body.stage,
      description: req.body.description,
      problem: req.body.problem,
      solution: req.body.solution,
      marketSize: req.body.marketSize,
      businessModel: req.body.businessModel,
      fundingGoal: req.body.fundingGoal,
      team: req.body.team || []
    };

    let startup;
    if (id) {
      // Update existing startup idea owned by current user
      startup = await Startup.findOneAndUpdate(
        { _id: id, user: req.user.id },
        { $set: startupFields },
        { new: true, runValidators: true }
      );
      if (!startup) {
        return res.status(404).json({ success: false, message: 'Startup idea not found or unauthorized' });
      }
    } else {
      // Create new startup idea
      startup = await Startup.create(startupFields);
    }

    res.status(200).json({
      success: true,
      startup
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's Startup details (lists all ideas)
// @route   GET /api/startup/me
// @access  Private (Startup role)
exports.getMyStartup = async (req, res, next) => {
  try {
    const startups = await Startup.find({ user: req.user.id });
    res.status(200).json({
      success: true,
      startups
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Run AI Evaluation on Startup
// @route   POST /api/startup/evaluate
// @access  Private (Startup role)
exports.runEvaluation = async (req, res, next) => {
  try {
    const { startupId } = req.body;
    if (!startupId) {
      return res.status(400).json({ success: false, message: 'Please provide a startup ID' });
    }

    const startup = await Startup.findOne({ _id: startupId, user: req.user.id });
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup idea not found' });
    }

    // Call AI evaluator service (calls Gemini)
    const evaluationData = await evaluateStartup(startup);

    let evaluation = await Evaluation.findOne({ startup: startup._id });
    if (evaluation) {
      // Update
      evaluation = await Evaluation.findOneAndUpdate(
        { startup: startup._id },
        { $set: evaluationData },
        { new: true }
      );
    } else {
      // Create
      evaluation = await Evaluation.create({
        startup: startup._id,
        ...evaluationData
      });
    }

    res.status(200).json({
      success: true,
      evaluation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Startup evaluation reports
// @route   GET /api/startup/evaluation
// @access  Private (Startup role, Investor role, Admin role)
exports.getEvaluation = async (req, res, next) => {
  try {
    const startupId = req.query.startupId;

    if (!startupId) {
      return res.status(400).json({ success: false, message: 'Please provide a startup ID' });
    }

    // If startup role, ensure they own this startup idea
    if (req.user.role === 'startup') {
      const startup = await Startup.findOne({ _id: startupId, user: req.user.id });
      if (!startup) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    const evaluation = await Evaluation.findOne({ startup: startupId });
    if (!evaluation) {
      return res.status(404).json({ success: false, message: 'No AI evaluation report found for this startup' });
    }

    res.status(200).json({
      success: true,
      evaluation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Run AI Pitch Deck and Proposal Enhancement
// @route   POST /api/startup/proposal/enhance
// @access  Private (Startup role)
exports.runProposalImprovement = async (req, res, next) => {
  try {
    const { startupId } = req.body;
    if (!startupId) {
      return res.status(400).json({ success: false, message: 'Please provide a startup ID' });
    }

    const startup = await Startup.findOne({ _id: startupId, user: req.user.id });
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup idea not found' });
    }

    // Call Gemini Proposal Builder
    const enhancedData = await improveProposal(startup);

    let proposal = await Proposal.findOne({ startup: startup._id });
    if (proposal) {
      proposal = await Proposal.findOneAndUpdate(
        { startup: startup._id },
        { $set: enhancedData },
        { new: true }
      );
    } else {
      proposal = await Proposal.create({
        startup: startup._id,
        ...enhancedData
      });
    }

    res.status(200).json({
      success: true,
      proposal
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get enhanced proposal details
// @route   GET /api/startup/proposal
// @access  Private (Startup, Investor, Admin)
exports.getProposal = async (req, res, next) => {
  try {
    const startupId = req.query.startupId;

    if (!startupId) {
      return res.status(400).json({ success: false, message: 'Please provide a startup ID' });
    }

    if (req.user.role === 'startup') {
      const startup = await Startup.findOne({ _id: startupId, user: req.user.id });
      if (!startup) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    const proposal = await Proposal.findOne({ startup: startupId });
    if (!proposal) {
      return res.status(404).json({ success: false, message: 'No pitch enhancements found' });
    }

    res.status(200).json({
      success: true,
      proposal
    });
  } catch (error) {
    next(error);
  }
};
