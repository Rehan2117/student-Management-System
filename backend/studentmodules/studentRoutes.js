const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Student = require("./student");

const router = express.Router();

// JWT Authentication Middleware
function verifyToken(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Please login first."
        });
    }

    const token = authHeader.split(" ")[1];

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.studentId = decoded.studentId;
        req.role = decoded.role;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token. Please login again."
        });

    }
}

// Admin Authorization Middleware
function verifyAdmin(req, res, next) {

    if (req.role !== "admin") {
        return res.status(403).json({
            message: "Access denied. Admin permission required."
        });
    }

    next();
}

// GET - View own profile
router.get("/me", verifyToken, async (req, res) => {
    try {

        const student = await Student.findById(req.studentId);

        if (!student) {
            return res.status(404).json({
                message: "Profile not found."
            });
        }

        res.json(student);

    } catch (error) {

        res.status(500).json({
            message: "Error fetching profile",
            error: error.message
        });

    }
});

// GET - View all students (Admin only)
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
    try {

        const students = await Student.find();

        res.json(students);

    } catch (error) {

        res.status(500).json({
            message: "Error fetching students",
            error: error.message
        });

    }
});

// POST - Register student (Public)
router.post("/register", async (req, res) => {
    try {

        const { name, roll, email, department, password } = req.body;

        if (!name || !roll || !email || !department || !password) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const existingRoll = await Student.findOne({ roll });

        if (existingRoll) {
            return res.status(409).json({
                message: "Roll number already registered"
            });
        }

        const existingEmail = await Student.findOne({ email });

        if (existingEmail) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const student = new Student({
            name,
            roll,
            email,
            department,
            password: hashedPassword,
            role: "student"
        });

        await student.save();

        res.status(201).json({
            message: "Student registered successfully!",
            student: {
                _id: student._id,
                name: student.name,
                roll: student.roll,
                email: student.email,
                department: student.department,
                role: student.role
            }
        });

    } catch (error) {

        res.status(500).json({
            message: "Error registering student",
            error: error.message
        });

    }
});

// POST - Student Login (Public)
router.post("/login", async (req, res) => {
    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Enter email and password"
            });
        }

        const student = await Student.findOne({ email }).select("+password");

        if (!student) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            student.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: "JWT secret is missing"
            });
        }

        const userRole = student.role || "student";

        const token = jwt.sign(
            {
                studentId: student._id,
                role: userRole
            },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.json({
            message: "Login successful!",
            token,
            student: {
                _id: student._id,
                name: student.name,
                roll: student.roll,
                email: student.email,
                department: student.department,
                role: userRole
            }
        });

    } catch (error) {

        res.status(500).json({
            message: "Login failed",
            error: error.message
        });

    }
});

// POST - Add student (Admin only)
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
    try {

        const { name, roll, email, department, password } = req.body;

        if (!name || !roll || !email || !department || !password) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const existingRoll = await Student.findOne({ roll });

        if (existingRoll) {
            return res.status(409).json({
                message: "Roll number already registered"
            });
        }

        const existingEmail = await Student.findOne({ email });

        if (existingEmail) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const student = new Student({
            name,
            roll,
            email,
            department,
            password: hashedPassword,
            role: "student"
        });

        await student.save();

        res.status(201).json({
            message: "Student added successfully!",
            student: {
                _id: student._id,
                name: student.name,
                roll: student.roll,
                email: student.email,
                department: student.department,
                role: student.role
            }
        });

    } catch (error) {

        res.status(500).json({
            message: "Error adding student",
            error: error.message
        });

    }
});

// PUT - Update student (Admin only)
router.put("/:id", verifyToken, verifyAdmin, async (req, res) => {
    try {

        const { name, roll, email, department } = req.body;

        const updates = {};

        if (name !== undefined) updates.name = name;
        if (roll !== undefined) updates.roll = roll;
        if (email !== undefined) updates.email = email;
        if (department !== undefined) updates.department = department;

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student updated successfully!",
            student
        });

    } catch (error) {

        res.status(500).json({
            message: "Error updating student",
            error: error.message
        });

    }
});

// DELETE - Delete student (Admin only)
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
    try {

        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student deleted successfully!"
        });

    } catch (error) {

        res.status(500).json({
            message: "Error deleting student",
            error: error.message
        });

    }
});

// EXPORT ROUTER AND MIDDLEWARE
module.exports = router;
module.exports.verifyToken = verifyToken;
module.exports.verifyAdmin = verifyAdmin