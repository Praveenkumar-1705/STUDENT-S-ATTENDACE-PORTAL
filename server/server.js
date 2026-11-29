const mongoose = require('mongoose');
const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const { syncAllIndexes } = require('./models');

let server;

async function startServer() {
  const dbStatus = await connectDB();
  if (dbStatus.connected) {
    await syncAllIndexes();
  }

  server = app.listen(env.port, () => {
    console.log(
      `[Server] Running in ${env.nodeEnv} mode on http://localhost:${env.port}`
    );
  });
}

async function shutdown(signal) {
  console.log(`\n[Server] Received ${signal}. Closing server gracefully...`);
  if (server) {
    server.close(async () => {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
      }
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (err) => {
  console.error(`[Server] Unhandled Rejection: ${err.message}`);
  shutdown('unhandledRejection');
});

startServer();
