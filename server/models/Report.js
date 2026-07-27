const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  startup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Startup',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  summary: {
    type: String
  },
  content: {
    type: String // Detailed report text/markdown
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Report', ReportSchema);
