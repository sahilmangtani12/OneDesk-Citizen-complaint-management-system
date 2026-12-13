const multer = require("multer");

// Store files in memory (as Buffers) instead of uploading to AWS S3.
// We'll convert each buffer to a base64 string and save it directly
// in the complaint document in MongoDB.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB per file; 5 files as base64 stay under MongoDB's 16MB document limit
});

module.exports = upload;