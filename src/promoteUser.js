// promoteUser.js
const mongoose = require("mongoose");
const User = require("./models/userModal"); // adjust path to your User model
require("dotenv").config();


// 🔹 Your MongoDB URI (from .env or hardcoded for now)
const MONGO_URI = process.env.MONGO_URI;

async function promoteUser(email) {
  try {
    // Connect to DB
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log("✅ Connected to MongoDB");

    // Update role
    const result = await User.updateOne(
      { email },
      { role: "admin" }
    );

    if (result.matchedCount === 0) {
      console.log("⚠️ No user found with that email");
    } else {
      console.log(`✅ User ${email} promoted to admin`);
    }

  } catch (err) {
    console.error("❌ Error:", err.message);
  } finally {
    mongoose.disconnect();
  }
}

// 🔹 Run with: node promoteUser.js someone@example.com
const email = process.argv[2];
if (!email) {
  console.error("❌ Please provide an email. Usage: node promoteUser.js someone@example.com");
  process.exit(1);
}

promoteUser(email);
