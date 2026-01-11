import express from "express"
import { pool } from "../server.js"
import { verifyToken } from "../middleware/auth.js"
import multer from "multer"

const router = express.Router()
const upload = multer({ dest: "uploads/" })

// Update profile
router.put("/profile", verifyToken, upload.single("profilePicture"), async (req, res) => {
  try {
    const { fullName, phone, bio } = req.body

    const connection = await pool.getConnection()

    let profilePicture = null
    if (req.file) {
      profilePicture = `/uploads/${req.file.filename}`
    }

    const updateQuery = profilePicture
      ? "UPDATE users SET full_name=?, phone=?, bio=?, profile_picture=? WHERE id=?"
      : "UPDATE users SET full_name=?, phone=?, bio=? WHERE id=?"

    const updateParams = profilePicture
      ? [fullName, phone, bio, profilePicture, req.userId]
      : [fullName, phone, bio, req.userId]

    await connection.query(updateQuery, updateParams)
    await connection.release()

    res.json({ message: "Profile updated successfully" })
  } catch (error) {
    console.error("Update profile error:", error)
    res.status(500).json({ error: "Failed to update profile" })
  }
})

// Get user dashboard stats
router.get("/stats", verifyToken, async (req, res) => {
  try {
    const connection = await pool.getConnection()

    // Total courses enrolled
    const [enrollments] = await connection.query("SELECT COUNT(*) as total FROM enrollments WHERE user_id = ?", [
      req.userId,
    ])

    // Completed courses
    const [completed] = await connection.query(
      'SELECT COUNT(*) as total FROM enrollments WHERE user_id = ? AND status = "completed"',
      [req.userId],
    )

    // Study hours
    const [studyHours] = await connection.query(
      "SELECT COALESCE(SUM(l.duration_minutes), 0) as total_minutes FROM lesson_progress lp JOIN lessons l ON lp.lesson_id = l.id WHERE lp.user_id = ? AND lp.completed = true",
      [req.userId],
    )

    await connection.release()

    res.json({
      totalCourses: enrollments[0].total,
      completedCourses: completed[0].total,
      studyHours: Math.round(studyHours[0].total_minutes / 60),
    })
  } catch (error) {
    console.error("Get stats error:", error)
    res.status(500).json({ error: "Failed to get stats" })
  }
})

export default router
