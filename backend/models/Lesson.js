const pool = require("../config/database")

class Lesson {
  static async create(lessonData, moduleId) {
    const { title, content, videoUrl, sequence, duration } = lessonData

    const [result] = await pool.query(
      "INSERT INTO lessons (module_id, title, content, video_url, sequence, duration) VALUES (?, ?, ?, ?, ?, ?)",
      [moduleId, title, content, videoUrl, sequence, duration],
    )

    return { id: result.insertId, ...lessonData }
  }

  static async findById(id) {
    const [lessons] = await pool.query("SELECT * FROM lessons WHERE id = ?", [id])
    return lessons[0]
  }

  static async update(id, lessonData) {
    const { title, content, videoUrl, sequence, duration } = lessonData

    await pool.query(
      "UPDATE lessons SET title = ?, content = ?, video_url = ?, sequence = ?, duration = ? WHERE id = ?",
      [title, content, videoUrl, sequence, duration, id],
    )

    return this.findById(id)
  }

  static async delete(id) {
    const [result] = await pool.query("DELETE FROM lessons WHERE id = ?", [id])
    return result.affectedRows > 0
  }
}

module.exports = Lesson
