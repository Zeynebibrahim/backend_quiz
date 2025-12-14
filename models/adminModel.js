const mongoose = require('mongoose');
const db = require('../config/database');
const bcrypt = require('bcryptjs');

const AdminSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique:true
    },
    password: {
        type: String,
        required: true,
    },
    resetCode: String,
});
const AdminModel = db.model ? db.model('Admin', AdminSchema) : mongoose.model('Admin', AdminSchema);
module.exports = AdminModel;