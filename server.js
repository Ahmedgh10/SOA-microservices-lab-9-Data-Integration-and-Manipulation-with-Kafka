require('dotenv').config({ quiet: true });

const express = require('express');
const { getMessageById, initDb, listMessages, pool } = require('./db');

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json());

app.get('/messages', async (req, res, next) => {
  try {
    const messages = await listMessages();
    res.json(messages);
  } catch (error) {
    next(error);
  }
});

app.get('/messages/:id', async (req, res, next) => {
  try {
    const message = await getMessageById(req.params.id);

    if (!message) {
      res.status(404).json({ error: 'Message not found' });
      return;
    }

    res.json(message);
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

const start = async () => {
  await initDb();

  const server = app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

start().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
