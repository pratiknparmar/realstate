const multer = require("multer");
const path = require("path");
const fs = require("fs");

const tempDir = path.join(process.cwd(), "public", "temp");

// Ensure the directory exists
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, tempDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// ✅ Add this fileFilter function
const fileFilter = (req, file, cb) => {

    console.log("Multer received file with MIME type:", file.mimetype);
    
    // Define the allowed MIME types
    const allowedMimeTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/svg+xml' ,
        'image/heic',
        'image/heif'  
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true); // Accept the file
    } else {
        // Reject the file and provide a specific error
        cb(new Error('Unsupported file type. Only JPG, PNG, GIF, SVG and heif are allowed.'), false);
    }
};

module.exports.upload = multer({
    storage: storage,
    fileFilter: fileFilter, // <-- Add the fileFilter to your multer config
});