const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    message: {
        type: String,
        required: true,
        trim: true
    },

    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    }

}, {
    timestamps: true
});

const Announcement = mongoose.model(
    "Announcement",
    announcementSchema
);

module.exports = Announcement;