const env = require('../config/env');
const { getDatabaseStatus } = require('../config/db');

/**
 * Returns server and MongoDB connection health metadata.
 */
function getHealthStatus(req, res) {
  const database = getDatabaseStatus();

  res.status(200).json({
    success: true,
    service: "Vignan's Students Portal API",
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database,
  });
}

module.exports = {
  getHealthStatus,
};
