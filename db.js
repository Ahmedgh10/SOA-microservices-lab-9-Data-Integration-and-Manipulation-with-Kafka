require('dotenv').config({ quiet: true });

const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE || 'tp9_kafka',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
});

const initDb = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS kafka_messages (
      id BIGSERIAL PRIMARY KEY,
      topic TEXT NOT NULL,
      partition INTEGER NOT NULL,
      offset_value BIGINT NOT NULL,
      message_key TEXT,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (topic, partition, offset_value)
    );
  `);
};

const insertKafkaMessage = async ({ topic, partition, offset, key, payload }) => {
  const result = await pool.query(
    `
      INSERT INTO kafka_messages (topic, partition, offset_value, message_key, payload)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (topic, partition, offset_value)
      DO UPDATE SET
        message_key = EXCLUDED.message_key,
        payload = EXCLUDED.payload
      RETURNING
        id,
        topic,
        partition,
        offset_value AS offset,
        message_key AS key,
        payload,
        created_at AS "createdAt";
    `,
    [topic, partition, offset, key, payload],
  );

  return result.rows[0];
};

const listMessages = async () => {
  const result = await pool.query(`
    SELECT
      id,
      topic,
      partition,
      offset_value AS offset,
      message_key AS key,
      payload,
      created_at AS "createdAt"
    FROM kafka_messages
    ORDER BY id DESC;
  `);

  return result.rows;
};

const getMessageById = async (id) => {
  const result = await pool.query(
    `
      SELECT
        id,
        topic,
        partition,
        offset_value AS offset,
        message_key AS key,
        payload,
        created_at AS "createdAt"
      FROM kafka_messages
      WHERE id = $1;
    `,
    [id],
  );

  return result.rows[0] || null;
};

module.exports = {
  pool,
  initDb,
  insertKafkaMessage,
  listMessages,
  getMessageById,
};
