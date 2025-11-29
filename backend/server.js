const express = require("express");
const cors = require("cors");
const connectDB = require("./db");
const Log = require('./models/Log'); // capital L

const app = express();

app.use(cors());
app.use(express.json());
connectDB();

app.get("/", (req, res) => {
    res.send("Backend running!");
});

app.post("/add-log", async (req, res) => {
    try {
        const { heartRate, bloodPressure, steps } = req.body;
        if (!heartRate || !bloodPressure || !steps) {
            return res.status(400).json({ message: "All fields are required" });
        }
        const newLog = await Log.create({ heartRate, bloodPressure, steps });
        res.status(201).json(newLog);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

app.get("/logs", async (req, res) => {
    try {
        const logs = await Log.find().sort({ createdAt: 1 });
        res.json(logs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

app.listen(5000, () => {
    console.log("Server started on port 5000");
});


