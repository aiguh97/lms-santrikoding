const Course = require("../models/Course")
const { sendSuccess, sendError } = require("../utils/response")
const { asyncHandler } = require("../utils/error-handler")
const { uploadToCloudinary, deleteFromCloudinary } = require("../utils/cloudinary-upload")

class CourseController {
  static getAllCourses = asyncHandler(async (req, res) => {
    const courses = await Course.findAll()
    sendSuccess(res, courses)
  })

  static getCourseById = asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.id)

    if (!course) {
      return sendError(res, "Course not found", 404)
    }

    sendSuccess(res, course)
  })

  static createCourse = asyncHandler(async (req, res) => {
    const { title, description, price, category, level, durationMinutes } = req.body

    // Validate required fields
    if (!title || !description || !category) {
      return sendError(res, "Title, description, and category are required", 400)
    }

    // Upload thumbnail if provided
    let thumbnail = null
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file.buffer, "course-thumbnails", "image")
      thumbnail = uploadResult.secure_url
    }

    const courseData = {
      title,
      description,
      thumbnail,
      price: price || 0,
      category,
      level: level || "beginner",
      durationMinutes: durationMinutes || 0,
    }

    const newCourse = await Course.create(courseData, req.userId)
    sendSuccess(res, newCourse, "Course created successfully", 201)
  })

  static updateCourse = asyncHandler(async (req, res) => {
    const { title, description, price, category, level, durationMinutes } = req.body

    // Check if course exists and belongs to user
    const course = await Course.findById(req.params.id)
    if (!course || course.instructor_id !== req.userId) {
      return sendError(res, "Course not found or unauthorized", 404)
    }

    // Upload new thumbnail if provided
    let thumbnail = course.thumbnail
    if (req.file) {
      // Delete old thumbnail if exists
      if (course.thumbnail) {
        try {
          const publicId = course.thumbnail.split("/").pop().split(".")[0]
          await deleteFromCloudinary(`lms/course-thumbnails/${publicId}`)
        } catch (error) {
          console.error("Failed to delete old thumbnail:", error)
        }
      }

      const uploadResult = await uploadToCloudinary(req.file.buffer, "course-thumbnails", "image")
      thumbnail = uploadResult.secure_url
    }

    const courseData = {
      title: title || course.title,
      description: description || course.description,
      thumbnail,
      price: price !== undefined ? price : course.price,
      category: category || course.category,
      level: level || course.level,
      durationMinutes: durationMinutes || course.duration_minutes,
    }

    const updatedCourse = await Course.update(req.params.id, courseData, req.userId)
    sendSuccess(res, updatedCourse, "Course updated successfully")
  })

  static deleteCourse = asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.id)

    if (!course || course.instructor_id !== req.userId) {
      return sendError(res, "Course not found or unauthorized", 404)
    }

    // Delete thumbnail from Cloudinary
    if (course.thumbnail) {
      try {
        const publicId = course.thumbnail.split("/").pop().split(".")[0]
        await deleteFromCloudinary(`lms/course-thumbnails/${publicId}`)
      } catch (error) {
        console.error("Failed to delete thumbnail:", error)
      }
    }

    const deleted = await Course.delete(req.params.id, req.userId)
    if (!deleted) {
      return sendError(res, "Failed to delete course", 400)
    }

    sendSuccess(res, {}, "Course deleted successfully")
  })

  static getInstructorCourses = asyncHandler(async (req, res) => {
    const courses = await Course.getByInstructor(req.userId)
    sendSuccess(res, courses)
  })
}

module.exports = CourseController
