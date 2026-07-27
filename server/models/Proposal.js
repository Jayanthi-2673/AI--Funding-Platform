const mongoose = require('mongoose');

const SlideSchema = new mongoose.Schema({
  slideNumber: { type: Number },
  title: { type: String, required: true },
  content: [{ type: String }]
});

const ProposalSchema = new mongoose.Schema({
  startup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Startup',
    required: true,
    unique: true
  },
  executiveSummary: {
    type: String,
    required: true
  },
  elevatorPitch: {
    type: String,
    required: true
  },
  enhancedProposal: {
    type: String,
    required: true
  },
  pitchDeckSlides: [SlideSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Proposal', ProposalSchema);
