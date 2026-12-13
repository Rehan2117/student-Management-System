const express = require("express");
const router = express.Router();

const Timetable = require("./timetable");
const { verifyToken, verifyAdmin } = require("./studentRoutes");

// ADD TIMETABLE (ADMIN ONLY)
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const {
            department,
            semester,
            day,
            subject,
            faculty,
            startTime,
            endTime,
            room
        } = req.body;

        if (
            !department || !semester || !day ||
            !subject || !faculty || !startTime ||
            !endTime || !room
        ) {
            return res.status(400).json({
                message: "Please fill all timetable fields."
            });
        }

        const timetable = new Timetable({
            department,
            semester,
            day,
            subject,
            faculty,
            startTime,
            endTime,
            room
        });

        await timetable.save();

        res.status(201).json({
            message: "Timetable added successfully!",
            timetable
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// GET ALL TIMETABLES (ADMIN AND STUDENT)
router.get("/", verifyToken, async (req, res) => {
    try {
        const filter = {};

        if (req.query.department) {
            filter.department = req.query.department;
        }

        if (req.query.semester) {
            filter.semester = req.query.semester;
        }

        const timetables = await Timetable.find(filter).sort({
            day: 1,
            startTime: 1
        });

        res.json(timetables);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// UPDATE TIMETABLE (ADMIN ONLY)
router.put("/:id", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const timetable = await Timetable.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!timetable) {
            return res.status(404).json({
                message: "Timetable not found."
            });
        }

        res.json({
            message: "Timetable updated successfully!",
            timetable
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// DELETE TIMETABLE (ADMIN ONLY)
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const timetable = await Timetable.findByIdAndDelete(
            req.params.id
        );

        if (!timetable) {
            return res.status(404).json({
                message: "Timetable not found."
            });
        }

        res.json({
            message: "Timetable deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
