const mongoose = require('mongoose');

const PresetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  speed: {
    type: Number,
    default: 0.85
  },
  pitch: {
    type: Number,
    default: 0.85
  },
  reverb: {
    type: Number,
    default: 0.5
  },
  bassBoost: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Preset', PresetSchema);
