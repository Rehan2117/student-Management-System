
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    roll: {
        type: String,
        required: true,
        unique: true
    },

    email: {
        type: String,
        required: true
    },

    department: {
        type: String,
        required: true
    },

    password: {
        type: String,
        select: false
    },

    role: {
        type: String,
        enum: ["admin", "student"],
        default: "student"
    }
});

const Student = mongoose.model("Student", studentSchema);

module.exports = Student;
