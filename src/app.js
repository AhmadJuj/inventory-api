const express = require('express');
const client = require('prom-client');
const { calculateRemaining } = require('./stock');

const app = express();
app.use(express.json());

// Collects default metrics such as CPU, memory and event loop delay.
client.collectDefaultMetrics();

// Shows that the application is running.
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Inventory API is running' });
});

// Prometheus reads the application metrics from here.
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.send(await client.register.metrics());
});

// Returns the remaining stock: quantity minus sold.
app.post('/stock', (req, res) => {
  const { quantity, sold } = req.body || {};
  try {
    res.json({ remaining: calculateRemaining(quantity, sold) });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Handles errors raised before a route runs, such as malformed JSON.
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON' });
  }
  return res.status(error.status || 500).json({ error: 'Request could not be processed' });
});

module.exports = app;
