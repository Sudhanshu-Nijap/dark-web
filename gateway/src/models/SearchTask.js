const mongoose = require('mongoose');

const searchTaskSchema = new mongoose.Schema({
  query: { type: String, required: true },
  organization: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  status: { type: String, enum: ['dispatched', 'v8_dispatched', 'completed', 'failed'], default: 'dispatched' },
  results_count: { type: Number, default: 0 }
});

// Index for chronologically sorting missions
searchTaskSchema.index({ timestamp: -1 });

module.exports = mongoose.model('SearchTask', searchTaskSchema);
