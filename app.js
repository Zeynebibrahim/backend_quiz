const express = require('express');
const app = express();

app.use(express.json());

// Try to mount auth routes if present
try {
  const authRoutes = require('./routes/authRoutes');
  app.use('/auth', authRoutes);
} catch (err) {
  // If routes aren't present or have issues, continue with a minimal app
}

module.exports = app;
