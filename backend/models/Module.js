const pool = require("../config/database")

class Module {
  static async create(moduleData, courseId) {
    const { title, description, sequence } = moduleData

    const [result] = await pool.query(
      "INSERT INTO course_modules (course_id, title, description, sequence) VALUES (?, ?, ?, ?)",
      [courseId, title, description, sequence],
    )

    return { id: result.insertId, ...moduleData }
  }

  static async findById(id) {
    const [modules] = await pool.query("SELECT * FROM course_modules WHERE id = ?", [id])
    return modules[0]
  }

  static async update(id, moduleData) {
    const { title, description, sequence } = moduleData

    await pool.query("UPDATE course_modules SET title = ?, description = ?, sequence = ? WHERE id = ?", [
      title,
      description,
      sequence,
      id,
    ])

    return this.findById(id)
  }

  static async delete(id) {
    const [result] = await pool.query("DELETE FROM course_modules WHERE id = ?", [id])
    return result.affectedRows > 0
  }
}

module.exports = Module
