const pool = require("../config/database")

class Course {
  static async findAll(limit = 50) {
    const [courses] = await pool.query(
      "SELECT c.*, u.full_name as instructor_name FROM courses c LEFT JOIN users u ON c.instructor_id = u.id ORDER BY c.created_at DESC LIMIT ?",
      [limit],
    )
    return courses
  }

  static async findById(id) {
    const [courses] = await pool.query(
      "SELECT c.*, u.full_name as instructor_name FROM courses c LEFT JOIN users u ON c.instructor_id = u.id WHERE c.id = ?",
      [id],
    )

    if (courses.length === 0) return null

    const course = courses[0]

    // Get modules
    const [modules] = await pool.query("SELECT * FROM course_modules WHERE course_id = ? ORDER BY sequence", [id])

    // Get lessons for each module
    for (const module of modules) {
      const [lessons] = await pool.query("SELECT * FROM lessons WHERE module_id = ? ORDER BY sequence", [module.id])
      module.lessons = lessons
    }

    course.modules = modules
    return course
  }

  static async create(courseData, instructorId) {
    const { title, description, thumbnail, price, category, level, durationMinutes } = courseData

    const [result] = await pool.query(
      "INSERT INTO courses (title, description, thumbnail, instructor_id, price, category, level, duration_minutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [title, description, thumbnail, instructorId, price, category, level, durationMinutes],
    )

    return { id: result.insertId, ...courseData }
  }

  static async update(id, courseData, instructorId) {
    const { title, description, thumbnail, price, category, level, durationMinutes } = courseData

    await pool.query(
      "UPDATE courses SET title = ?, description = ?, thumbnail = ?, price = ?, category = ?, level = ?, duration_minutes = ? WHERE id = ? AND instructor_id = ?",
      [title, description, thumbnail, price, category, level, durationMinutes, id, instructorId],
    )

    return this.findById(id)
  }

  static async delete(id, instructorId) {
    const [result] = await pool.query("DELETE FROM courses WHERE id = ? AND instructor_id = ?", [id, instructorId])
    return result.affectedRows > 0
  }

  static async getByInstructor(instructorId) {
    const [courses] = await pool.query("SELECT * FROM courses WHERE instructor_id = ? ORDER BY created_at DESC", [
      instructorId,
    ])
    return courses
  }
}

module.exports = Course
