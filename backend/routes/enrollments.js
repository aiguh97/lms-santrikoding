import express from "express"
import { pool } from "../server.js"
import { verifyToken } from "../middleware/auth.js"

const router = express.Router()

// Get user enrollments
router.get("/my-courses", verifyToken, async (req, res) => {
  try {
    const connection = await pool.getConnection()
    const [enrollments] = await connection.query(
      "SELECT e.*, c.title, c.thumbnail, c.price FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE e.user_id = ?",
      [req.userId],
    )
    await connection.release()

    res.json(enrollments)
  } catch (error) {
    console.error("Get enrollments error:", error)
    res.status(500).json({ error: "Failed to get enrollments" })
  }
})

// Enroll in course
router.post("/enroll", verifyToken, async (req, res) => {
  try {
    const { courseId } = req.body

    const connection = await pool.getConnection()

    // Check if already enrolled
    const [existing] = await connection.query("SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?", [
      req.userId,
      courseId,
    ])

    if (existing.length > 0) {
      await connection.release()
      return res.status(400).json({ error: "Already enrolled in this course" })
    }

    // Create enrollment
    const [result] = await connection.query("INSERT INTO enrollments (user_id, course_id, status) VALUES (?, ?, ?)", [
      req.userId,
      courseId,
      "active",
    ])

    await connection.release()

    res.status(201).json({ enrollmentId: result.insertId, message: "Enrolled successfully" })
  } catch (error) {
    console.error("Enroll error:", error)
    res.status(500).json({ error: "Failed to enroll" })
  }
})

export default router
