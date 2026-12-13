
const express = require("express");
const router = express.Router();

const Attendance = require("./attendance");
const Student = require("./student");

const { verifyToken, verifyAdmin } = require("./studentRoutes");

// Admin: Mark attendance
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { studentId, date, status } = req.body;

        if (!studentId || !date || !status) {
            return res.status(400).json({
                message: "Please provide student, date and status"
            });
        }

        if (!["Present", "Absent"].includes(status)) {
            return res.status(400).json({
                message: "Invalid attendance status"
            });
        }

        const student = await Student.findById(studentId);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const attendanceDate = new Date(date);

        if (isNaN(attendanceDate.getTime())) {
            return res.status(400).json({
                message: "Invalid date"
            });
        }

        attendanceDate.setUTCHours(0, 0, 0, 0);

        const attendance = await Attendance.findOneAndUpdate(
            {
                student: studentId,
                date: attendanceDate
            },
            {
                student: studentId,
                date: attendanceDate,
                status,
                markedBy: req.studentId
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.json({
            message: "Attendance saved successfully",
            attendance
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to mark attendance",
            error: error.message
        });
    }
});

// Admin: View all attendance
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const attendance = await Attendance.find()
            .populate("student", "name roll department")
            .sort({ date: -1 });

        res.json(attendance);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch attendance"
        });
    }
});

// Student: View own attendance
router.get("/my", verifyToken, async (req, res) => {
    try {
        const attendance = await Attendance.find({
            student: req.studentId
        }).sort({ date: -1 });

        const total = attendance.length;
        const present = attendance.filter(
            item => item.status === "Present"
        ).length;

        const percentage = total === 0
            ? 0
            : ((present / total) * 100).toFixed(2);

        res.json({
            attendance,
            total,
            present,
            absent: total - present,
            percentage
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch your attendance"
        });
    }
});

module.exports = router;
module.exports.verifyToken = verifyToken;
module.exports.verifyAdmin = verifyAdmin;
