const express = require("express");
const router = express.Router();

const Announcement = require("./announcement");
const { verifyToken, verifyAdmin } = require("./studentRoutes");

// CREATE ANNOUNCEMENT
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { title, message } = req.body;

        if (!title || !message) {
            return res.status(400).json({
                message: "Title and message are required."
            });
        }

        const announcement = new Announcement({
            title: title,
            message: message,
            postedBy: req.studentId
        });

        await announcement.save();

        res.status(201).json({
            message: "Announcement published successfully!",
            announcement
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// GET ALL ANNOUNCEMENTS
router.get("/", verifyToken, async (req, res) => {
    try {
        const announcements = await Announcement.find()
            .populate("postedBy", "name")
            .sort({ createdAt: -1 });

        res.json(announcements);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// UPDATE ANNOUNCEMENT
router.put("/:id", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { title, message } = req.body;

        const announcement = await Announcement.findByIdAndUpdate(
            req.params.id,
            { title, message },
            { new: true, runValidators: true }
        );

        if (!announcement) {
            return res.status(404).json({
                message: "Announcement not found."
            });
        }

        res.json({
            message: "Announcement updated successfully!",
            announcement
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// DELETE ANNOUNCEMENT
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const announcement = await Announcement.findByIdAndDelete(
            req.params.id
        );

        if (!announcement) {
            return res.status(404).json({
                message: "Announcement not found."
            });
        }

        res.json({
            message: "Announcement deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;