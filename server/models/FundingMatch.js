const mongoose = require('mongoose');

const FundingMatchSchema = new mongoose.Schema({
  startup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Startup',
    required: true
  },
  matchType: {
    type: String,
    enum: ['investor', 'scheme', 'incubator'],
    required: true
  },
  investor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Investor'
  },
  scheme: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'GovernmentScheme'
  },
  incubator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Incubator'
  },
  matchScore: {
    type: Number,
    required: true
  },
  explanation: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Unsaved', 'Saved', 'Applied'],
    default: 'Unsaved'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('FundingMatch', FundingMatchSchema);
