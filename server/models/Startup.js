const mongoose = require('mongoose');

const TeamMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, required: true },
  experience: { type: String }
});

const StartupSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  companyName: {
    type: String,
    required: [true, 'Please add a company name']
  },
  tagline: {
    type: String,
    required: [true, 'Please add a tagline']
  },
  industry: {
    type: String,
    required: [true, 'Please specify an industry']
  },
  stage: {
    type: String,
    enum: ['Ideation', 'Prototype', 'Minimum Viable Product', 'Early Traction', 'Scaling'],
    default: 'Ideation'
  },
  description: {
    type: String,
    required: [true, 'Please add a description of your startup']
  },
  problem: {
    type: String,
    required: [true, 'Describe the problem you are solving']
  },
  solution: {
    type: String,
    required: [true, 'Describe your solution']
  },
  marketSize: {
    type: String,
    required: [true, 'Describe your target market and market size']
  },
  businessModel: {
    type: String,
    required: [true, 'Describe your business model / monetization strategy']
  },
  fundingGoal: {
    type: Number,
    required: [true, 'Specify your funding goal in USD']
  },
  team: [TeamMemberSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Startup', StartupSchema);
