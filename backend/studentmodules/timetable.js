const mongoose = require("mongoose");

const timetableSchema = new mongoose.Schema({

    department: {
        type: String,
        required: true
    },

    semester: {
        type: String,
        required: true
    },

    day: {
        type: String,
        required: true,
        enum: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
        ]
    },

    subject: {
        type: String,
        required: true
    },

    faculty: {
        type: String,
        required: true
    },

    startTime: {
        type: String,
        required: true
    },

    endTime: {
        type: String,
        required: true
    },

    room: {
        type: String,
        required: true
    }

}, {
    timestamps: true
});

const Timetable = mongoose.model(
    "Timetable",
    timetableSchema
);

module.exports = Timetable;