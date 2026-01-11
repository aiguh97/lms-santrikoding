const multer = require("multer")

const storage = multer.memoryStorage()

const fileFilter = (req, file, cb) => {
  const allowedImageTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"]
  const allowedVideoTypes = ["video/mp4", "video/mpeg", "video/quicktime"]
  const allowedFileTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ]

  const allAllowed = [...allowedImageTypes, ...allowedVideoTypes, ...allowedFileTypes]

  if (allAllowed.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error("Invalid file type"))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
})

module.exports = upload
