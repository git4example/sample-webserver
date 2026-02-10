const express = require('express');
const app = express();

// Get configuration from environment variables
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';

// Connection logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${req.method} ${req.url} - IP: ${req.ip}`;
  console.log(logEntry);
  
  // Log response when finished
  res.on('finish', () => {
    console.log(`[${timestamp}] Response: ${res.statusCode} ${res.statusMessage}`);
  });
  
  next();
});

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Connection successful!',
    server: {
      host: HOST,
      port: PORT,
      timestamp: new Date().toISOString()
    }
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy' });
});

const server = app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
  console.log(`Binding to: ${HOST}`);
  console.log(`Test with: curl http://localhost:${PORT}`);
});

// Log all connection events at the server level
server.on('connection', (socket) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] New connection from ${socket.remoteAddress}:${socket.remotePort}`);
  
  socket.on('close', (hadError) => {
    console.log(`[${timestamp}] Connection closed ${hadError ? 'with error' : 'normally'}`);
  });
  
  socket.on('error', (err) => {
    console.log(`[${timestamp}] Socket error: ${err.message}`);
  });
});
