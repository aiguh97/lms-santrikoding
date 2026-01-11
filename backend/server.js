const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")
const http = require("http")
const { Server } = require("socket.io")

dotenv.config()

const app = express()
const server = http.createServer(app)

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000"

/* =========================
   ✅ CORS (WAJIB DI ATAS)
========================= */
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
)

// Handle preflight
app.options("*", cors())

/* =========================
   Middleware
========================= */
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

/* =========================
   Routes
========================= */
const authRoutes = require("./routes/auth-routes")
const courseRoutes = require("./routes/course-routes")
const userRoutes = require("./routes/user-routes")

app.use("/api/auth", authRoutes)
app.use("/api/courses", courseRoutes)
app.use("/api/users", userRoutes)

/* =========================
   Socket.IO
========================= */
const io = new Server(server, {
  cors: {
    origin: FRONTEND_URL,
    methods: ["GET", "POST"],
    credentials: true,
  },
})

io.on("connection", (socket) => {
  console.log("[v0] Socket connected:", socket.id)

  socket.on("join-quiz", (quizId) => {
    socket.join(`quiz-${quizId}`)
    io.to(`quiz-${quizId}`).emit("user-joined", { socketId: socket.id })
  })

  socket.on("submit-answer", (data) => {
    const { quizId, questionId, answer } = data
    io.to(`quiz-${quizId}`).emit("answer-submitted", { questionId, answer })
  })

  socket.on("update-leaderboard", (data) => {
    const { quizId, leaderboard } = data
    io.to(`quiz-${quizId}`).emit("leaderboard-updated", leaderboard)
  })

  socket.on("leave-quiz", (quizId) => {
    socket.leave(`quiz-${quizId}`)
  })

  socket.on("disconnect", () => {
    console.log("[v0] Socket disconnected:", socket.id)
  })
})

/* =========================
   Health Check
========================= */
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date() })
})

/* =========================
   Error Handler
========================= */
app.use((error, req, res, next) => {
  console.error("[v0] Error:", error)
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Internal server error",
  })
})

/* =========================
   Start Server
========================= */
const PORT = process.env.PORT || 5003

server.listen(PORT, () => {
  console.log(`[v0] Server running on http://localhost:${PORT}`)
})

module.exports = { app, server, io }
