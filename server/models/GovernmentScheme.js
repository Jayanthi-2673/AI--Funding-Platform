const mongoose = require('mongoose');

const GovernmentSchemeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  eligibility: {
    type: String,
    required: true
  },
  fundingAmount: {
    type: Number,
    required: true
  },
  agency: {
    type: String,
    required: true
  },
  focusSectors: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('GovernmentScheme', GovernmentSchemeSchema);
