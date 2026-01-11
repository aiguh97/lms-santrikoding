import express from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { pool } from "../server.js"
import { verifyToken } from "../middleware/auth.js"

const router = express.Router()

// Register with email/password
router.post("/register", async (req, res) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body

    // Validation
    if (!fullName || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: "All fields are required" })
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" })
    }

    const connection = await pool.getConnection()

    // Check if user exists
    const [existingUser] = await connection.query("SELECT id FROM users WHERE email = ?", [email])
    if (existingUser.length > 0) {
      await connection.release()
      return res.status(400).json({ error: "Email already registered" })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const [result] = await connection.query(
      "INSERT INTO users (full_name, email, password_hash, provider) VALUES (?, ?, ?, ?)",
      [fullName, email, hashedPassword, "local"],
    )

    await connection.release()

    res.status(201).json({
      message: "Registration successful",
      userId: result.insertId,
    })
  } catch (error) {
    console.error("Register error:", error)
    res.status(500).json({ error: "Registration failed" })
  }
})

// Login with email/password
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" })
    }

    const connection = await pool.getConnection()

    // Find user
    const [users] = await connection.query("SELECT * FROM users WHERE email = ? AND provider = ?", [email, "local"])

    if (users.length === 0) {
      await connection.release()
      return res.status(401).json({ error: "Invalid email or password" })
    }

    const user = users[0]

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash)
    if (!isPasswordValid) {
      await connection.release()
      return res.status(401).json({ error: "Invalid email or password" })
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "your_jwt_secret_key",
      { expiresIn: "7d" },
    )

    // Store session
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    await connection.query("INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)", [
      user.id,
      token,
      expiresAt,
    ])

    await connection.release()

    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        profilePicture: user.profile_picture,
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: "Login failed" })
  }
})

// Get current user
router.get("/me", verifyToken, async (req, res) => {
  try {
    const connection = await pool.getConnection()
    const [users] = await connection.query("SELECT * FROM users WHERE id = ?", [req.userId])
    await connection.release()

    if (users.length === 0) {
      return res.status(404).json({ error: "User not found" })
    }

    const user = users[0]
    res.json({
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      profilePicture: user.profile_picture,
      phone: user.phone,
      bio: user.bio,
    })
  } catch (error) {
    console.error("Get user error:", error)
    res.status(500).json({ error: "Failed to get user" })
  }
})

// Google OAuth callback (you'll handle this in frontend)
router.post("/google", async (req, res) => {
  try {
    const { googleId, email, fullName, profilePicture } = req.body

    const connection = await pool.getConnection()

    // Find or create user
    const [existingUsers] = await connection.query("SELECT * FROM users WHERE provider_id = ? AND provider = ?", [
      googleId,
      "google",
    ])

    let user
    if (existingUsers.length > 0) {
      user = existingUsers[0]
    } else {
      // Create new user from Google OAuth
      const [result] = await connection.query(
        "INSERT INTO users (full_name, email, provider, provider_id, profile_picture) VALUES (?, ?, ?, ?, ?)",
        [fullName, email, "google", googleId, profilePicture],
      )
      user = { id: result.insertId, full_name: fullName, email, role: "user", profile_picture: profilePicture }
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "your_jwt_secret_key",
      { expiresIn: "7d" },
    )

    // Store session
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    await connection.query("INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)", [
      user.id,
      token,
      expiresAt,
    ])

    await connection.release()

    res.json({ token, user: { id: user.id, fullName: user.full_name, email: user.email, role: user.role } })
  } catch (error) {
    console.error("Google auth error:", error)
    res.status(500).json({ error: "Google authentication failed" })
  }
})

// Logout
router.post("/logout", verifyToken, async (req, res) => {
  try {
    const connection = await pool.getConnection()
    await connection.query("DELETE FROM sessions WHERE user_id = ?", [req.userId])
    await connection.release()

    res.json({ message: "Logout successful" })
  } catch (error) {
    console.error("Logout error:", error)
    res.status(500).json({ error: "Logout failed" })
  }
})

export default router
