const mongoose = require('mongoose');

/**
 * Runs a callback inside a MongoDB multi-document ACID transaction.
 * Automatically commits on success, aborts on error, and closes the session.
 *
 * @template T
 * @param {(session: mongoose.ClientSession) => Promise<T>} work
 * @returns {Promise<T>}
 */
async function withTransaction(work) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

module.exports = withTransaction;
