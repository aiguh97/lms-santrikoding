const express = require("express")
const AuthController = require("../controllers/AuthController")
const { verifyToken } = require("../middleware/auth")

const router = express.Router()

router.post("/register", AuthController.register)
router.post("/login", AuthController.login)
router.post("/google", AuthController.googleAuth)
router.get("/me", verifyToken, AuthController.getCurrentUser)
router.post("/logout", verifyToken, AuthController.logout)

module.exports = router
