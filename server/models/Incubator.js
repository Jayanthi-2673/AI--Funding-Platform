const mongoose = require('mongoose');

const IncubatorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  focusSectors: [{
    type: String
  }],
  benefits: [{
    type: String
  }],
  location: {
    type: String,
    required: true
  },
  website: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Incubator', IncubatorSchema);
