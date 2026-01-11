const express = require("express")
const EnrollmentController = require("../controllers/EnrollmentController")
const { verifyToken } = require("../middleware/auth")

const router = express.Router()

router.get("/my-courses", verifyToken, EnrollmentController.getUserCourses)
router.get("/:courseId/progress", verifyToken, EnrollmentController.getProgress)
router.post("/mark-complete", verifyToken, EnrollmentController.markLessonComplete)

module.exports = router
