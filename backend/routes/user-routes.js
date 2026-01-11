const express = require("express")
const UserController = require("../controllers/UserController")
const { verifyToken } = require("../middleware/auth")
const upload = require("../middleware/upload")

const router = express.Router()

router.get("/profile", verifyToken, UserController.getProfile)
router.put("/profile", verifyToken, upload.single("profilePicture"), UserController.updateProfile)
router.post(
  "/upload-profile-picture",
  verifyToken,
  upload.single("profilePicture"),
  UserController.uploadProfilePicture,
)

module.exports = router
