const Startup = require('../models/Startup');
const Investor = require('../models/Investor');
const GovernmentScheme = require('../models/GovernmentScheme');
const Incubator = require('../models/Incubator');
const FundingMatch = require('../models/FundingMatch');
const { runStartupMatching } = require('../ai/matchingAI');

// @desc    Generate/Recalculate Matches for Startup
// @route   POST /api/matching/generate
// @access  Private (Startup role)
exports.generateMatches = async (req, res, next) => {
  try {
    const { startupId } = req.body;
    if (!startupId) {
      return res.status(400).json({ success: false, message: 'Please provide a startup ID' });
    }

    const startup = await Startup.findOne({ _id: startupId, user: req.user.id });
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup profile not found.' });
    }

    // Pull pools from database
    const investors = await Investor.find({});
    const schemes = await GovernmentScheme.find({});
    const incubators = await Incubator.find({});

    // Run matching logic
    const investorMatches = await runStartupMatching(startup, investors, 'investor');
    const schemeMatches = await runStartupMatching(startup, schemes, 'scheme');
    const incubatorMatches = await runStartupMatching(startup, incubators, 'incubator');

    const allMatches = [...investorMatches, ...schemeMatches, ...incubatorMatches];

    // Clear old unsaved matches
    await FundingMatch.deleteMany({ startup: startup._id, status: 'Unsaved' });

    // Save matches to DB (ignore duplicate match mappings by replacing or skipping)
    for (const match of allMatches) {
      const query = { startup: startup._id, matchType: match.matchType };
      if (match.matchType === 'investor') query.investor = match.investor;
      if (match.matchType === 'scheme') query.scheme = match.scheme;
      if (match.matchType === 'incubator') query.incubator = match.incubator;

      const existingMatch = await FundingMatch.findOne(query);
      if (!existingMatch) {
        await FundingMatch.create(match);
      } else {
        // Update score and explanation
        existingMatch.matchScore = match.matchScore;
        existingMatch.explanation = match.explanation;
        await existingMatch.save();
      }
    }

    // Return all current matches populated
    const finalMatches = await FundingMatch.find({ startup: startup._id })
      .populate('investor')
      .populate('scheme')
      .populate('incubator');

    res.status(200).json({
      success: true,
      matches: finalMatches
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all matched items for current startup
// @route   GET /api/matching/me
// @access  Private (Startup role)
exports.getMyMatches = async (req, res, next) => {
  try {
    const startupId = req.query.startupId;
    if (!startupId) {
      return res.status(400).json({ success: false, message: 'Please provide a startup ID' });
    }

    const startup = await Startup.findOne({ _id: startupId, user: req.user.id });
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup profile not found' });
    }

    const matches = await FundingMatch.find({ startup: startup._id })
      .populate('investor')
      .populate('scheme')
      .populate('incubator');

    res.status(200).json({
      success: true,
      matches
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update match status (Save/Apply)
// @route   PUT /api/matching/:id
// @access  Private (Startup role)
exports.updateMatchStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Unsaved', 'Saved', 'Applied'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    let match = await FundingMatch.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ success: false, message: 'Match mapping not found' });
    }

    // Ensure match belongs to user's startup
    const startup = await Startup.findOne({ user: req.user.id });
    if (!startup || match.startup.toString() !== startup._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    match.status = status;
    await match.save();

    res.status(200).json({
      success: true,
      match
    });
  } catch (error) {
    next(error);
  }
};
