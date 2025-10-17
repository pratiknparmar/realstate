const { v2 } = require("cloudinary");
const fs = require("fs");

v2.config({
    api_key: "247261485395358",
    api_secret: "xCFJpuXxP3kXxkCvUEEPJ_D1_aI",
    cloud_name: "dm6cpqvty",
});

const uploadOnCloudinary = async (localFilePath) => {
    console.log("Cloudinay upload on process")
    try {
        console.log("Attempting to upload to Cloudinary:", localFilePath);
        
        if (!localFilePath) {
            console.log("No file path provided to uploadOnCloudinary");
            return null;
        }

        // Check if file exists
        if (!fs.existsSync(localFilePath)) {
            console.log("File does not exist at path:", localFilePath);
            return null;
        }

        // Log file size for debugging
        const stats = fs.statSync(localFilePath);
        console.log(`File size: ${stats.size} bytes`);

        const response = await v2.uploader.upload(localFilePath, {
            resource_type: "auto",
            fetch_format: "auto"
        });

        console.log("Cloudinary upload successful:", response.secure_url);
        
        // Clean up the local file after successful upload
        fs.unlinkSync(localFilePath);
        
        return response;
    } catch (error) {
        console.error("Cloudinary upload error:", error);
        
        // Don't delete the file on error if you want to retry
        // If you want to clean up anyway, uncomment this:
        if (localFilePath && fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
        
        return null;
    }
};

module.exports = uploadOnCloudinary