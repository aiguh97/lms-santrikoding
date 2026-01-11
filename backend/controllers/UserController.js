const User = require("../models/User")
const { sendSuccess, sendError } = require("../utils/response")
const { asyncHandler } = require("../utils/error-handler")
const { uploadToCloudinary, deleteFromCloudinary } = require("../utils/cloudinary-upload")

class UserController {
  static updateProfile = asyncHandler(async (req, res) => {
    const { fullName, phone, bio } = req.body

    // Get current user
    const user = await User.findById(req.userId)
    if (!user) {
      return sendError(res, "User not found", 404)
    }

    // Upload profile picture if provided
    let profilePicture = user.profile_picture
    if (req.file) {
      // Delete old picture if exists
      if (user.profile_picture) {
        try {
          const publicId = user.profile_picture.split("/").pop().split(".")[0]
          await deleteFromCloudinary(`lms/profile-pictures/${publicId}`)
        } catch (error) {
          console.error("Failed to delete old picture:", error)
        }
      }

      const uploadResult = await uploadToCloudinary(req.file.buffer, "profile-pictures", "image")
      profilePicture = uploadResult.secure_url
    }

    const userData = {
      fullName: fullName || user.full_name,
      phone: phone || user.phone,
      bio: bio || user.bio,
      profilePicture,
    }

    const updatedUser = await User.update(req.userId, userData)

    sendSuccess(
      res,
      {
        id: updatedUser.id,
        fullName: updatedUser.full_name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        bio: updatedUser.bio,
        profilePicture: updatedUser.profile_picture,
      },
      "Profile updated successfully",
    )
  })

  static getProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.userId)

    if (!user) {
      return sendError(res, "User not found", 404)
    }

    sendSuccess(res, {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      bio: user.bio,
      profilePicture: user.profile_picture,
    })
  })

  static uploadProfilePicture = asyncHandler(async (req, res) => {
    if (!req.file) {
      return sendError(res, "No file provided", 400)
    }

    const user = await User.findById(req.userId)
    if (!user) {
      return sendError(res, "User not found", 404)
    }

    // Delete old picture if exists
    if (user.profile_picture) {
      try {
        const publicId = user.profile_picture.split("/").pop().split(".")[0]
        await deleteFromCloudinary(`lms/profile-pictures/${publicId}`)
      } catch (error) {
        console.error("Failed to delete old picture:", error)
      }
    }

    const uploadResult = await uploadToCloudinary(req.file.buffer, "profile-pictures", "image")
    const updatedUser = await User.updateProfilePicture(req.userId, uploadResult.secure_url)

    sendSuccess(
      res,
      {
        profilePicture: updatedUser.profile_picture,
      },
      "Profile picture uploaded successfully",
    )
  })
}

module.exports = UserController
