const mongoose = require('mongoose');
const db = require('../config/database');

const BlacklistSchema = new mongoose.Schema({
    token: String,
    createdAt: { type: Date, default: Date.now, expires: 3600 } // yetnaha token aprés une heure 
});

const BlacklistModel = db.model('Blacklist', BlacklistSchema);
module.exports = BlacklistModel;