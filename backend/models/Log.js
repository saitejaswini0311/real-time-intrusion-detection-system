const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
  },
  sourceIp: {
    type: String,
    required: true,
  },
  destIp: {
    type: String,
    required: true,
  },
  port: {
    type: Number,
    required: true,
  },
  protocol: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
  },
  severity: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    required: true,
  },
  nodeId: {
    type: String,
    required: true,
  }
});

// Index for faster filtering by date, type, and severity
logSchema.index({ timestamp: -1 });
logSchema.index({ type: 1 });
logSchema.index({ severity: 1 });

module.exports = mongoose.model('Log', logSchema);
