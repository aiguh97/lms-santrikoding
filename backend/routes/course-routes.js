const express = require("express")
const CourseController = require("../controllers/CourseController")
const { verifyToken, verifyAdmin, verifyInstructor } = require("../middleware/auth")
const upload = require("../middleware/upload")

const router = express.Router()

router.get("/", CourseController.getAllCourses)
router.get("/instructor/my-courses", verifyToken, verifyInstructor, CourseController.getInstructorCourses)
router.get("/:id", CourseController.getCourseById)
router.post("/", verifyToken, verifyInstructor, upload.single("thumbnail"), CourseController.createCourse)
router.put("/:id", verifyToken, verifyInstructor, upload.single("thumbnail"), CourseController.updateCourse)
router.delete("/:id", verifyToken, verifyInstructor, CourseController.deleteCourse)

module.exports = router
