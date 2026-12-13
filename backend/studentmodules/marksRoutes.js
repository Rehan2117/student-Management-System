const express = require("express");
const router = express.Router();

const Marks = require("./marks");
const Student = require("./student");

const { verifyToken, verifyAdmin } = require("./studentRoutes");


// ADMIN: ADD MARKS
router.post("/", verifyToken, verifyAdmin, async (req, res) => {

    try {

        const {
            studentId,
            subject,
            marksObtained,
            totalMarks,
            semester,
            examType
        } = req.body;

        if (
            !studentId ||
            !subject ||
            marksObtained === undefined ||
            totalMarks === undefined ||
            !semester ||
            !examType
        ) {
            return res.status(400).json({
                message: "Please provide all required details"
            });
        }

        if (
            !Number.isFinite(Number(marksObtained)) ||
            !Number.isFinite(Number(totalMarks)) ||
            Number(marksObtained) < 0 ||
            Number(totalMarks) <= 0 ||
            Number(marksObtained) > Number(totalMarks)
        ) {
            return res.status(400).json({
                message: "Please enter valid marks"
            });
        }

        const student = await Student.findById(studentId);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const marks = new Marks({

            student: studentId,
            subject,
            marksObtained: Number(marksObtained),
            totalMarks: Number(totalMarks),
            semester,
            examType,
            addedBy: req.studentId

        });

        await marks.save();

        res.status(201).json({
            message: "Marks added successfully!",
            marks
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Marks already exist for this subject and exam"
            });
        }

        res.status(500).json({
            message: "Failed to add marks",
            error: error.message
        });

    }

});


// ADMIN: VIEW ALL MARKS
router.get("/", verifyToken, verifyAdmin, async (req, res) => {

    try {

        const marks = await Marks.find()
            .populate("student", "name roll department")
            .sort({ createdAt: -1 });

        res.json(marks);

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch marks"
        });

    }

});


// STUDENT: VIEW OWN MARKS
router.get("/my", verifyToken, async (req, res) => {

    try {

        const marks = await Marks.find({
            student: req.studentId
        }).sort({ semester: 1, subject: 1 });

        let obtained = 0;
        let total = 0;

        marks.forEach(item => {

            obtained += item.marksObtained;
            total += item.totalMarks;

        });

        const percentage = total === 0
            ? 0
            : ((obtained / total) * 100).toFixed(2);

        res.json({

            marks,
            totalSubjects: marks.length,
            obtainedMarks: obtained,
            totalMarks: total,
            percentage

        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch your marks"
        });

    }

});


// ADMIN: UPDATE MARKS
router.put("/:id", verifyToken, verifyAdmin, async (req, res) => {

    try {

        const {
            subject,
            marksObtained,
            totalMarks,
            semester,
            examType
        } = req.body;

        if (
            !subject ||
            marksObtained === undefined ||
            totalMarks === undefined ||
            !semester ||
            !examType
        ) {
            return res.status(400).json({
                message: "Please provide all required details"
            });
        }

        if (
            !Number.isFinite(Number(marksObtained)) ||
            !Number.isFinite(Number(totalMarks)) ||
            Number(marksObtained) < 0 ||
            Number(totalMarks) <= 0 ||
            Number(marksObtained) > Number(totalMarks)
        ) {
            return res.status(400).json({
                message: "Please enter valid marks"
            });
        }

        const marks = await Marks.findByIdAndUpdate(
            req.params.id,
            {
                subject,
                marksObtained: Number(marksObtained),
                totalMarks: Number(totalMarks),
                semester,
                examType
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!marks) {
            return res.status(404).json({
                message: "Marks record not found"
            });
        }

        res.json({
            message: "Marks updated successfully!",
            marks
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Duplicate marks record"
            });
        }

        res.status(500).json({
            message: "Failed to update marks",
            error: error.message
        });

    }

});


// ADMIN: DELETE MARKS
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {

    try {

        const marks = await Marks.findByIdAndDelete(req.params.id);

        if (!marks) {
            return res.status(404).json({
                message: "Marks record not found"
            });
        }

        res.json({
            message: "Marks deleted successfully!"
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to delete marks"
        });

    }

});


module.exports = router;