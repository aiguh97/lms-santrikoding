const Enrollment = require("../models/Enrollment")
const { sendSuccess, sendError } = require("../utils/response")
const { asyncHandler } = require("../utils/error-handler")

class EnrollmentController {
  static getUserCourses = asyncHandler(async (req, res) => {
    const enrollments = await Enrollment.findUserCourses(req.userId)
    sendSuccess(res, enrollments)
  })

  static getProgress = asyncHandler(async (req, res) => {
    const { courseId } = req.params

    const enrollment = await Enrollment.findByUserAndCourse(req.userId, courseId)
    if (!enrollment) {
      return sendError(res, "Not enrolled in this course", 403)
    }

    const progress = await Enrollment.getProgress(req.userId, courseId)
    sendSuccess(res, progress)
  })

  static markLessonComplete = asyncHandler(async (req, res) => {
    const { courseId, lessonId } = req.body

    if (!courseId || !lessonId) {
      return sendError(res, "courseId and lessonId are required", 400)
    }

    const enrollment = await Enrollment.findByUserAndCourse(req.userId, courseId)
    if (!enrollment) {
      return sendError(res, "Not enrolled in this course", 403)
    }

    await Enrollment.updateProgress(req.userId, courseId, lessonId)
    sendSuccess(res, {}, "Lesson marked as complete")
  })
}

module.exports = EnrollmentController
