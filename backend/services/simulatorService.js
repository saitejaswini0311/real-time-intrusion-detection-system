const { emitTrafficData, emitAlert } = require('./socketService');
const Log = require('../models/Log');
const BlockedIp = require('../models/BlockedIp');

const NODE_IDS = ['node-1', 'node-2', 'node-3', 'node-4'];
const PROTOCOLS = ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS'];
const ATTACK_TYPES = ['DDoS', 'Brute Force', 'Port Scan', 'SQL Injection'];
const KNOWN_ATTACKER_IPS = ['192.168.1.105', '10.0.0.42', '172.16.254.1', '203.0.113.50'];

// Helper to get random item
const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomIp = () => `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
const getRandomPort = () => Math.floor(Math.random() * 65535);

let totalTraffic = 0;
let isRunning = false;
let simulationInterval;
let blockedIpsSet = new Set();

const updateBlockedIps = async () => {
  try {
    const blocked = await BlockedIp.find({}, 'ip');
    blockedIpsSet = new Set(blocked.map(b => b.ip));
    console.log(`Updated blocked IPs: ${blockedIpsSet.size} active blocks`);
  } catch (err) {
    console.error("Error updating blocked IPs", err);
  }
};

const generateNormalTraffic = () => {
  const count = Math.floor(Math.random() * 50) + 10; // 10-60 packets per tick
  totalTraffic += count;
  
  const trafficData = {
    timestamp: new Date(),
    packets: count,
    node: getRandom(NODE_IDS),
    activeConnections: Math.floor(Math.random() * 1000) + 500,
  };

  emitTrafficData(trafficData);
};

const generateAttack = async () => {
  // 30% chance to generate an attack every tick (increased for visibility)
  if (Math.random() > 0.3) return;

  // Pick a known attacker IP 50% of the time, so we can test blocking
  const sourceIp = Math.random() > 0.5 ? getRandom(KNOWN_ATTACKER_IPS) : getRandomIp();

  // If IP is blocked, stop the attack and simulate firewall drop
  if (blockedIpsSet.has(sourceIp)) {
    // Optionally emit a "dropped" metric or just silently drop
    return;
  }

  const attackType = getRandom(ATTACK_TYPES);
  const severity = attackType === 'DDoS' || attackType === 'SQL Injection' ? 'High' : (Math.random() > 0.5 ? 'Medium' : 'Low');
  
  const alertData = {
    timestamp: new Date(),
    sourceIp,
    destIp: getRandomIp(),
    port: getRandomPort(),
    protocol: getRandom(PROTOCOLS),
    type: attackType,
    severity: severity,
    nodeId: getRandom(NODE_IDS)
  };

  // Save to DB
  try {
    const newLog = new Log(alertData);
    await newLog.save();
    
    // Emit alert via WebSocket
    emitAlert(alertData);
  } catch (err) {
    console.error("Error saving simulated attack to DB:", err);
  }
};

const startSimulation = async () => {
  if (isRunning) return;
  isRunning = true;
  console.log("Distributed node simulation started...");
  
  await updateBlockedIps();

  // Tick every 2 seconds
  simulationInterval = setInterval(() => {
    generateNormalTraffic();
    generateAttack();
  }, 2000);
};

const stopSimulation = () => {
  if (!isRunning) return;
  isRunning = false;
  clearInterval(simulationInterval);
  console.log("Simulation stopped.");
};

module.exports = {
  startSimulation,
  stopSimulation,
  updateBlockedIps
};
