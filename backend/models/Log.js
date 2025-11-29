const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
    heartRate: { type: Number, required: true },
    bloodPressure: { type: String, required: true },
    steps: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Log', logSchema); // Capital L

