const pool = require("../config/database")
const bcrypt = require("bcryptjs")

class User {
  static async findByEmail(email) {
    const [users] = await pool.query("SELECT * FROM users WHERE email = ?", [email])
    return users[0]
  }

  static async findById(id) {
    const [users] = await pool.query("SELECT * FROM users WHERE id = ?", [id])
    return users[0]
  }

  static async findByProviderId(providerId, provider) {
    const [users] = await pool.query("SELECT * FROM users WHERE provider_id = ? AND provider = ?", [
      providerId,
      provider,
    ])
    return users[0]
  }

  static async create(userData) {
    const { fullName, email, password, provider, providerId, profilePicture } = userData

    let hashedPassword = null
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10)
    }

    const [result] = await pool.query(
      "INSERT INTO users (full_name, email, password_hash, provider, provider_id, profile_picture, role) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [fullName, email, hashedPassword, provider, providerId, profilePicture, "user"],
    )

    return { id: result.insertId, ...userData }
  }

  static async update(id, userData) {
    const { fullName, phone, bio, profilePicture } = userData

    await pool.query("UPDATE users SET full_name = ?, phone = ?, bio = ?, profile_picture = ? WHERE id = ?", [
      fullName,
      phone,
      bio,
      profilePicture,
      id,
    ])

    return this.findById(id)
  }

  static async updateProfilePicture(id, profilePicture) {
    await pool.query("UPDATE users SET profile_picture = ? WHERE id = ?", [profilePicture, id])
    return this.findById(id)
  }

  static async verifyPassword(password, hashedPassword) {
    return bcrypt.compare(password, hashedPassword)
  }
}

module.exports = User
