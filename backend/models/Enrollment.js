const pool = require("../config/database")

class Enrollment {
  static async findByUserAndCourse(userId, courseId) {
    const [enrollments] = await pool.query("SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?", [
      userId,
      courseId,
    ])
    return enrollments[0]
  }

  static async findUserCourses(userId) {
    const [enrollments] = await pool.query(
      "SELECT e.*, c.title, c.thumbnail, c.price FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE e.user_id = ? ORDER BY e.created_at DESC",
      [userId],
    )
    return enrollments
  }

  static async create(userId, courseId) {
    const [result] = await pool.query("INSERT INTO enrollments (user_id, course_id, status) VALUES (?, ?, ?)", [
      userId,
      courseId,
      "active",
    ])
    return { id: result.insertId, userId, courseId, status: "active" }
  }

  static async updateProgress(userId, courseId, lessonId) {
    await pool.query(
      "INSERT INTO user_lesson_progress (user_id, course_id, lesson_id) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE completed_at = NOW()",
      [userId, courseId, lessonId],
    )
  }

  static async getProgress(userId, courseId) {
    const [progress] = await pool.query(
      "SELECT COUNT(*) as completed_lessons FROM user_lesson_progress WHERE user_id = ? AND course_id = ?",
      [userId, courseId],
    )

    const [totalLessons] = await pool.query(
      "SELECT COUNT(l.id) as total FROM lessons l JOIN course_modules cm ON l.module_id = cm.id WHERE cm.course_id = ?",
      [courseId],
    )

    return {
      completedLessons: progress[0].completed_lessons,
      totalLessons: totalLessons[0].total,
      percentage: totalLessons[0].total > 0 ? (progress[0].completed_lessons / totalLessons[0].total) * 100 : 0,
    }
  }
}

module.exports = Enrollment
