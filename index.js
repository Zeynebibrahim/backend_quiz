require('dotenv').config();

const app = require('./app');
const db = require('./config/database');
const AdminModel = require('./models/adminModel');

// port
const port = 3000;


app.get('/', (req, res) => {
    res.send("Hello World");
});

// Serveur
app.listen(port, () => {
    console.log(`Server listening on port http://localhost:${port}`);
});