const mongoose = require('mongoose');

const threatSchema = new mongoose.Schema({
  record_id: { type: String, unique: true },
  organization: { type: String, required: true },
  search_query: { type: String },
  source_type: { type: String, enum: ['onion', 'pastebin', 'reddit', 'urlhaus'], required: true },
  title: { type: String, required: true },
  content: { type: String },
  post_url: { type: String },
  matched_keywords: [{ type: String }],
  threat_category: { type: String },
  severity: { type: String, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'], default: 'LOW' },
  risk_score: { type: Number, min: 0, max: 100 },
  confidence: { type: Number, min: 0, max: 1 },
  iocs: {
    ipv4: [{ type: String }],
    email: [{ type: String }],
    onion_url: [{ type: String }],
    btc_address: [{ type: String }],
    eth_address: [{ type: String }],
    cve: [{ type: String }],
    domain: [{ type: String }]
  },
  created_at: { type: Date, default: Date.now },
  status: { type: String, enum: ['new', 'processed', 'alerted'], default: 'new' }
});

// Indexes for fast searching
threatSchema.index({ risk_score: -1 });
threatSchema.index({ created_at: -1 });
threatSchema.index({ organization: 1 });

module.exports = mongoose.model('Threat', threatSchema);
