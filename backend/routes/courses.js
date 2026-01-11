import express from "express"
import { pool } from "../server.js"
import { verifyToken, verifyAdmin } from "../middleware/auth.js"

const router = express.Router()

// Get all courses
router.get("/", async (req, res) => {
  try {
    const connection = await pool.getConnection()
    const [courses] = await connection.query(
      "SELECT c.*, u.full_name as instructor_name FROM courses c LEFT JOIN users u ON c.instructor_id = u.id LIMIT 50",
    )
    await connection.release()

    res.json(courses)
  } catch (error) {
    console.error("Get courses error:", error)
    res.status(500).json({ error: "Failed to get courses" })
  }
})

// Get course by ID
router.get("/:id", async (req, res) => {
  try {
    const connection = await pool.getConnection()

    // Get course
    const [courses] = await connection.query(
      "SELECT c.*, u.full_name as instructor_name FROM courses c LEFT JOIN users u ON c.instructor_id = u.id WHERE c.id = ?",
      [req.params.id],
    )

    if (courses.length === 0) {
      await connection.release()
      return res.status(404).json({ error: "Course not found" })
    }

    // Get modules
    const [modules] = await connection.query("SELECT * FROM course_modules WHERE course_id = ? ORDER BY sequence", [
      req.params.id,
    ])

    // Get lessons for each module
    for (const module of modules) {
      const [lessons] = await connection.query("SELECT * FROM lessons WHERE module_id = ? ORDER BY sequence", [
        module.id,
      ])
      module.lessons = lessons
    }

    courses[0].modules = modules
    await connection.release()

    res.json(courses[0])
  } catch (error) {
    console.error("Get course error:", error)
    res.status(500).json({ error: "Failed to get course" })
  }
})

// Create course (admin only)
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { title, description, thumbnail, price, category, level, durationMinutes } = req.body

    const connection = await pool.getConnection()
    const [result] = await connection.query(
      "INSERT INTO courses (title, description, thumbnail, instructor_id, price, category, level, duration_minutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [title, description, thumbnail, req.userId, price, category, level, durationMinutes],
    )
    await connection.release()

    res.status(201).json({ id: result.insertId, message: "Course created successfully" })
  } catch (error) {
    console.error("Create course error:", error)
    res.status(500).json({ error: "Failed to create course" })
  }
})

// Update course
router.put("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { title, description, thumbnail, price, category, level, durationMinutes } = req.body

    const connection = await pool.getConnection()
    await connection.query(
      "UPDATE courses SET title=?, description=?, thumbnail=?, price=?, category=?, level=?, duration_minutes=? WHERE id = ? AND instructor_id = ?",
      [title, description, thumbnail, price, category, level, durationMinutes, req.params.id, req.userId],
    )
    await connection.release()

    res.json({ message: "Course updated successfully" })
  } catch (error) {
    console.error("Update course error:", error)
    res.status(500).json({ error: "Failed to update course" })
  }
})

// Delete course
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const connection = await pool.getConnection()
    await connection.query("DELETE FROM courses WHERE id = ? AND instructor_id = ?", [req.params.id, req.userId])
    await connection.release()

    res.json({ message: "Course deleted successfully" })
  } catch (error) {
    console.error("Delete course error:", error)
    res.status(500).json({ error: "Failed to delete course" })
  }
})

export default router
