const cloudinary = require("../config/cloudinary")
const streamifier = require("streamifier")

const uploadToCloudinary = (buffer, folder, resourceType = "auto") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `lms/${folder}`,
        resource_type: resourceType,
        quality: "auto",
      },
      (error, result) => {
        if (error) reject(error)
        else resolve(result)
      },
    )

    streamifier.createReadStream(buffer).pipe(stream)
  })
}

const deleteFromCloudinary = (publicId) => {
  return cloudinary.uploader.destroy(publicId)
}

module.exports = { uploadToCloudinary, deleteFromCloudinary }
