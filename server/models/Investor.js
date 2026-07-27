const mongoose = require('mongoose');

const InvestorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  company: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  minInvestment: {
    type: Number,
    required: true
  },
  maxInvestment: {
    type: Number,
    required: true
  },
  stagesFocus: [{
    type: String,
    enum: ['Ideation', 'Prototype', 'Minimum Viable Product', 'Early Traction', 'Scaling']
  }],
  industriesFocus: [{
    type: String
  }],
  website: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Investor', InvestorSchema);
