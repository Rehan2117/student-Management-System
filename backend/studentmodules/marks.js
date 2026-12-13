const mongoose = require("mongoose");

const marksSchema = new mongoose.Schema({

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },

    subject: {
        type: String,
        required: true
    },

    marksObtained: {
        type: Number,
        required: true,
        min: 0
    },

    totalMarks: {
        type: Number,
        required: true,
        min: 1
    },

    semester: {
        type: String,
        required: true
    },

    examType: {
        type: String,
        required: true
    },

    addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    }

}, {
    timestamps: true
});

marksSchema.index(
    { student: 1, subject: 1, semester: 1, examType: 1 },
    { unique: true }
);

const Marks = mongoose.model("Marks", marksSchema);

module.exports = Marks;