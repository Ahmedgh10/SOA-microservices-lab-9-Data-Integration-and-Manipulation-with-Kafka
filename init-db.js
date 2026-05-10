const { initDb, pool } = require('./db');

const run = async () => {
  await initDb();
  console.log('kafka_messages table is ready.');
  await pool.end();
};

run().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
