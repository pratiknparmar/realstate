const multer = require("multer")
const path = require("path")
const fs = require("fs")

const tempDir = path.join(process.cwd(), "public", "temp");

// Ensure the directory exists
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
    console.log(`Created directory: ${tempDir}`);
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Use the absolute path we created
        cb(null, tempDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
module.exports.upload = multer({
    storage: storage
})