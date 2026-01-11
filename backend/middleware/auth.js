const jwt = require("jsonwebtoken")

const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]

    if (!token) {
      return res.status(401).json({ error: "No token provided" })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_jwt_secret_key")

    req.userId = decoded.userId
    req.userRole = decoded.role
    next()
  } catch (error) {
    res.status(401).json({ error: "Invalid token" })
  }
}

const verifyAdmin = (req, res, next) => {
  if (req.userRole !== "admin") {
    return res.status(403).json({ error: "Admin access required" })
  }
  next()
}

const verifyInstructor = (req, res, next) => {
  if (req.userRole !== "admin" && req.userRole !== "instructor") {
    return res.status(403).json({ error: "Instructor access required" })
  }
  next()
}

module.exports = { verifyToken, verifyAdmin, verifyInstructor }
