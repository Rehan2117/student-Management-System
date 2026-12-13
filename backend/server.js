const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Student Routes
const studentRoutes = require("./studentmodules/studentRoutes");
app.use("/api/students", studentRoutes);

// Attendance Routes
const attendanceRoutes = require("./studentmodules/attendanceRoutes");
app.use("/api/attendance", attendanceRoutes);

// Marks Routes
const marksRoutes = require("./studentmodules/marksRoutes");
app.use("/api/marks", marksRoutes);

// Announcement Routes
const announcementRoutes = require("./studentmodules/announcementRoutes");
app.use("/api/announcements", announcementRoutes);

// Timetable Routes
const timetableRoutes = require("./studentmodules/timetableRoutes");
app.use("/api/timetable", timetableRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Student Management System Backend is Running!");
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");
    })
    .catch((error) => {
        console.log("MongoDB Connection Failed:", error.message);
    });

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});