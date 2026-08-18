const multer = require("multer");

// Store files in memory (as Buffers) instead of uploading to AWS S3.
// We'll convert each buffer to a base64 string and save it directly
// in the complaint document in MongoDB.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file, adjust if needed
});

module.exports = upload;