const mongoose = require('mongoose');

const statementSchema = new mongoose.Schema({
    region: String,
    type: String,
    text: String,
    date: Date,
    createdAt: { type: Date, default: Date.now },
    approved: { type: Boolean, default: false } // Новый статус
});

module.exports = mongoose.model('Statement', statementSchema);