const express = require('express');
const mongoose = require('mongoose');
const responseTime = require('response-time');
const client = require('prom-client');
const cors = require('cors');
require('dotenv').config();

const app = express();
const { createLogger, transports } = require("winston");
const LokiTransport = require("winston-loki");
const options = {
  transports: [
    new LokiTransport({
      // Use 'http://loki:3100' if Node is in Docker
      // Use 'http://localhost:3100' if Node is running directly on your PC
      host: "http://loki:3100", 
      labels: { 
        app: 'todo-backend', 
        job: 'nodejs-app' 
      }, 
      json: true,
      replaceTimestamp: true,
      onConnectionError: (err) => {
        console.error("CRITICAL: Could not connect to Loki!", err.message);
      }
    })
  ]
};

const logger = createLogger(options);

// Log immediately to "seed" the labels
logger.info("Loki Logger Initialized");
// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/todos', require('./routes/todos'));
app.get("/", (req, res) => {
    logger.info("Hello, this is a log message from the root route!");
    res.send("Welcome to the Todo API");
}
);

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log('DB Connection Error: ', err));
const register = new client.Registry();

// Add default metrics (CPU, memory, event loop lag, etc.)
client.collectDefaultMetrics({
    register // Optional prefix for your metrics
});
const totalRequests = new client.Counter({
    name: "http_requests_total_count",
    help: "Total number of HTTP requests",
    registers: [register] // <--- Add this line
});
const reqResTime = new client.Histogram({
    name: "http_express_req_res_time",
    help: "This tells how much time is taken by req and res",
    labelNames: ["method", "route", "status_code"],
    buckets: [0.1, 0.5, 1, 1.5, 2, 5, 10],
    registers: [register] // Add this line to connect it to your 'register'
});
app.use(responseTime((req, res, time) => {
    totalRequests.inc();
    reqResTime.labels(req.method, req.route ? req.route.path : req.path, res.statusCode).observe(time);
}));
// The /metrics route for Prometheus to scrape
app.get('/metrics', async (req, res) => {
    res.setHeader('Content-Type', register.contentType);
    res.send(await register.metrics());
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});