const User = require("../models/User")
const jwt = require("jsonwebtoken")
const { validateEmail, validatePassword, validateFields } = require("../utils/validators")
const { sendSuccess, sendError } = require("../utils/response")
const { asyncHandler } = require("../utils/error-handler")
const pool = require("../config/database")

class AuthController {
  static register = asyncHandler(async (req, res) => {
    const { fullName, email, password, confirmPassword } = req.body

    const validation = validateFields({ fullName, email, password, confirmPassword })
    if (!validation.isValid) {
      return sendError(res, `${validation.missingField} is required`, 400)
    }

    if (!validateEmail(email)) {
      return sendError(res, "Invalid email format", 400)
    }

    if (!validatePassword(password)) {
      return sendError(res, "Password must be at least 6 characters", 400)
    }

    if (password !== confirmPassword) {
      return sendError(res, "Passwords do not match", 400)
    }

    const existingUser = await User.findByEmail(email)
    if (existingUser) {
      return sendError(res, "Email already registered", 400)
    }

    const newUser = await User.create({
      fullName,
      email,
      password,
    })

    sendSuccess(res, { userId: newUser.id, email: newUser.email }, "Registration successful", 201)
  })

  static login = asyncHandler(async (req, res) => {
    const { email, password } = req.body

    const validation = validateFields({ email, password })
    if (!validation.isValid) {
      return sendError(res, `${validation.missingField} is required`, 400)
    }

    const user = await User.findByEmail(email)
    if (!user || !user.password_hash) {
      return sendError(res, "Invalid email or password", 401)
    }

    const isPasswordValid = await User.verifyPassword(password, user.password_hash)
    if (!isPasswordValid) {
      return sendError(res, "Invalid email or password", 401)
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "your_jwt_secret_key",
      { expiresIn: "7d" },
    )

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    await pool.query("INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)", [user.id, token, expiresAt])

    sendSuccess(res, {
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        profilePicture: user.profile_picture_url,
      },
    })
  })

  static googleAuth = asyncHandler(async (req, res) => {
    const { googleId, email, fullName, profilePicture } = req.body

    const validation = validateFields({ googleId, email, fullName })
    if (!validation.isValid) {
      return sendError(res, `${validation.missingField} is required`, 400)
    }

    let user = await User.findByGoogleId(googleId)

    if (!user) {
      user = await User.create({
        fullName,
        email,
        googleId,
        profilePicture,
      })
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "your_jwt_secret_key",
      { expiresIn: "7d" },
    )

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    await pool.query("INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)", [user.id, token, expiresAt])

    sendSuccess(res, {
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        profilePicture: user.profile_picture_url,
      },
    })
  })

  static getCurrentUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.userId)

    if (!user) {
      return sendError(res, "User not found", 404)
    }

    sendSuccess(res, {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      profilePicture: user.profile_picture,
      phone: user.phone,
      bio: user.bio,
    })
  })

  static logout = asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM sessions WHERE user_id = ?", [req.userId])
    sendSuccess(res, {}, "Logout successful")
  })
}

module.exports = AuthController
