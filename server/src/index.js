const express = require('express');
const cors = require('cors');
const path = require('path');
const uploadRoutes = require('./routes/upload.routes');
const exportRoutes = require('./routes/export.routes');
const transactionRoutes = require('./routes/transactions.routes');
const { errorHandler } = require('./middleware/error.middleware');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Ensure uploads directory exists
const fs = require('fs');
const uploadsDir = process.env.VERCEL ? '/tmp/uploads' : path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Routes
app.use('/api/upload', uploadRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/transactions', transactionRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Global error handler
app.use(errorHandler);

// Start server in non-serverless environments
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`P&L Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
