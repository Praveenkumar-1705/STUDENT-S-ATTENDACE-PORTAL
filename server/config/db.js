const dns = require('dns');
const mongoose = require('mongoose');
const env = require('./env');

const LOOPBACK_DNS = new Set(['127.0.0.1', '127.0.1.1', '::1']);

/**
 * Ensures Node's c-ares DNS resolver does not fall back to a dead loopback address
 * when resolving MongoDB Atlas +srv records on Windows.
 */
function ensureDnsServers() {
  const servers = dns.getServers();
  const onlyLoopback =
    servers.length === 0 || servers.every((addr) => LOOPBACK_DNS.has(addr));
  if (onlyLoopback) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
}

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Checks whether a MongoDB URI is populated with real credentials rather than template placeholders.
 * @param {string} uri
 * @returns {boolean}
 */
function hasValidMongoUri(uri) {
  if (!uri || typeof uri !== 'string') return false;
  const hasPlaceholders =
    uri.includes('<username>') ||
    uri.includes('<password>') ||
    uri.includes('<cluster-url>');
  return !hasPlaceholders;
}

/**
 * Connects Mongoose to MongoDB Atlas using the configured MONGODB_URI.
 * @returns {Promise<{ connected: boolean, state: string, host: string | null }>}
 */
async function connectDB() {
  if (!hasValidMongoUri(env.mongoUri)) {
    console.warn(
      '[DB] MONGODB_URI is missing or still uses template placeholders. Update server/.env with your MongoDB Atlas URI.'
    );
    return { connected: false, state: 'not_configured', host: null };
  }

  try {
    ensureDnsServers();
    const conn = await mongoose.connect(env.mongoUri, {
      dbName: env.mongoDbName,
      serverSelectionTimeoutMS: 8000,
    });
    console.log(
      `[DB] MongoDB Atlas connected: ${conn.connection.host} (db: ${conn.connection.name})`
    );
    return {
      connected: true,
      state: READY_STATES[conn.connection.readyState] || 'connected',
      host: conn.connection.host,
    };
  } catch (error) {
    console.error(`[DB] MongoDB connection failed: ${error.message}`);
    if (env.nodeEnv === 'production') {
      process.exit(1);
    }
    return { connected: false, state: 'error', host: null };
  }
}

/**
 * Returns the current Mongoose connection status without exposing connection secrets.
 * @returns {{ state: string, host: string | null, name: string | null }}
 */
function getDatabaseStatus() {
  const { readyState, host, name } = mongoose.connection;
  return {
    state: READY_STATES[readyState] || 'unknown',
    host: readyState === 1 ? host : null,
    name: readyState === 1 ? name : null,
  };
}

module.exports = {
  connectDB,
  getDatabaseStatus,
};
