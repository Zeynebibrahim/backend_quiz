const mongoose = require ('mongoose');

const connection = mongoose.createConnection('mongodb+srv://zeynebTestiny:Testiny1234@testiny.xmrfgqw.mongodb.net/').on('open',()=>{
    console.log("MongoDb connected");

}).on('error',()=>{
    console.log("MongoDb connection error ");
});

module.exports = connection ;