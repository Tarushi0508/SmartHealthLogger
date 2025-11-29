const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./db');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Schema
const logSchema = new mongoose.Schema({
    heartRate: Number,
    bloodPressure: String,
    steps: Number
}, { timestamps: true });

const Log = mongoose.model('Log', logSchema);

// Routes
app.post('/add-log', async (req, res) => {
    try {
        const log = new Log(req.body);
        await log.save();
        res.status(200).json({ message: "Log added" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/logs', async (req, res) => {
    try {
        const logs = await Log.find().sort({ createdAt: -1 });
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start server
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));

