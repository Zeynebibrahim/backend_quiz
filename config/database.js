try {
  const projectConnection = require('../config');
  module.exports = projectConnection;
} catch (err) {
  const mongoose = require('mongoose');
  const uri = process.env.MONGO_URI || process.env.DB_URI;

  if (!uri) {
    console.warn('No MongoDB URI provided ');
    module.exports = mongoose;
  } else {
    mongoose
      .connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })
      .then(() => console.log('MongoDB connected'))
      .catch((err) => {
        console.error('MongoDB connection error:', err);
        process.exit(1);
      });

    module.exports = mongoose;
  }
}
