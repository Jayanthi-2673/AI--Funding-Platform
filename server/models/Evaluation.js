const mongoose = require('mongoose');

const EvaluationSchema = new mongoose.Schema({
  startup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Startup',
    required: true,
    unique: true
  },
  scores: {
    fundingReadiness: { type: Number, required: true },
    innovation: { type: Number, required: true },
    market: { type: Number, required: true },
    businessModel: { type: Number, required: true },
    overall: { type: Number, required: true }
  },
  swot: {
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    opportunities: [{ type: String }],
    threats: [{ type: String }]
  },
  risks: [{ type: String }],
  feedback: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Evaluation', EvaluationSchema);
