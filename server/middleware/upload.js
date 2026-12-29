const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

// choose extension from the real mimetype, never from the user's filename
const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const makeUploader = (folder, maxMB = 2) => {
  const dir = path.join(__dirname, "..", "uploads", folder);
  fs.mkdirSync(dir, { recursive: true });

  return multer({
    storage: multer.diskStorage({
      destination: dir,
      filename: (req, file, cb) =>
        cb(null, crypto.randomBytes(16).toString("hex") + EXT[file.mimetype]),
    }),
    limits: { fileSize: maxMB * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (!EXT[file.mimetype]) return cb(new Error("Only JPG, PNG or WEBP images allowed"));
      cb(null, true);
    },
  });
};

module.exports = { makeUploader };