// Load environment variables from .env file
require('dotenv').config();

// Import required modules
const app = require('./app');
const db = require('./config/database');
const AdminModel = require('./models/adminModel');

// Set port
const port = 3000;

// Basic route
app.get('/', (req, res) => {
    res.send("Hello World");
});

// Start the server
app.listen(port, () => {
    console.log(`Server listening on port http://localhost:${port}`);
});