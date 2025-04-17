const mongoose = require("mongoose");
require("dotenv").config()

const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB..." + process.env.MONGO_URI);
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB connected");
  } catch (error) {
    console.error("Database connection failed", error);
    process.exit(1);
  }
};

module.exports = connectDB;
