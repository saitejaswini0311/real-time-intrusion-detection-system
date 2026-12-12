const express = require('express');
const Log = require('../models/Log');

const router = express.Router();

// Middleware to authenticate token (basic version)
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token.split(' ')[1], process.env.JWT_SECRET || 'secret');
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// Get logs with filtering and pagination
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { type, severity, startDate, endDate, page = 1, limit = 50 } = req.query;

    let query = {};

    if (type) query.type = type;
    if (severity) query.severity = severity;
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const logs = await Log.find(query)
      .sort({ timestamp: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Log.countDocuments(query);

    res.json({
      logs,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Export logs as CSV
router.get('/export', authMiddleware, async (req, res) => {
  try {
    const logs = await Log.find().sort({ timestamp: -1 }).limit(1000); // Limit to last 1000 for safety in demo
    
    // Create CSV string
    const headers = ['Timestamp', 'Source IP', 'Destination IP', 'Port', 'Protocol', 'Type', 'Severity', 'Node ID'];
    const csvRows = [headers.join(',')];
    
    logs.forEach(log => {
      const row = [
        new Date(log.timestamp).toISOString(),
        log.sourceIp,
        log.destIp,
        log.port,
        log.protocol,
        log.type,
        log.severity,
        log.nodeId
      ];
      csvRows.push(row.join(','));
    });

    const csvData = csvRows.join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=logs.csv');
    res.status(200).send(csvData);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

const BlockedIp = require('../models/BlockedIp');

// Get blocked IPs
router.get('/blocked-ips', authMiddleware, async (req, res) => {
  try {
    const blockedIps = await BlockedIp.find().sort({ blockedAt: -1 });
    res.json(blockedIps);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Block an IP
router.post('/block', authMiddleware, async (req, res) => {
  try {
    const { ip, reason } = req.body;
    
    const existing = await BlockedIp.findOne({ ip });
    if (existing) {
      return res.status(400).json({ message: 'IP is already blocked' });
    }

    const blockedIp = new BlockedIp({ ip, reason });
    await blockedIp.save();

    // Trigger simulator update
    const { updateBlockedIps } = require('../services/simulatorService');
    await updateBlockedIps();

    res.status(201).json({ message: 'IP blocked successfully', ip });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Unblock an IP
router.post('/unblock', authMiddleware, async (req, res) => {
  try {
    const { ip } = req.body;
    
    await BlockedIp.findOneAndDelete({ ip });

    // Trigger simulator update
    const { updateBlockedIps } = require('../services/simulatorService');
    await updateBlockedIps();

    res.json({ message: 'IP unblocked successfully', ip });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
