const mongoose = require('mongoose');
require('dotenv').config(); // Load environment variables

// --- LOAD YOUR MODELS ---
// Update these paths if your models are located elsewhere
const User = require('./models/userModal');
const Chat = require('./models/chatModal');
const RentalProperty = require('./models/listingModal');

// --- CONFIGURATION ---
// The email of the user you want to delete
const USER_EMAIL_TO_DELETE = 'basubodhisattwa6@outlook.com';

// Your MongoDB connection string from your .env file
const DB_CONNECTION_STRING = process.env.MONGO_URI; // Or process.env.DB_URI, etc.

/**
 * Main function to run the deletion script.
 */
const deleteUserByEmail = async () => {
  if (!DB_CONNECTION_STRING) {
    console.error('Error: MONGODB_URI is not defined in your .env file.');
    return;
  }

  try {
    // 1. Connect to the database
    console.log('Connecting to database...');
    await mongoose.connect(DB_CONNECTION_STRING);
    console.log('Database connected.');

    // 2. Find the user
    console.log(`Finding user with email: ${USER_EMAIL_TO_DELETE}...`);
    const user = await User.findOne({ email: USER_EMAIL_TO_DELETE });

    if (!user) {
      console.log('User not found. No action taken.');
      return;
    }

    const userId = user._id;
    console.log(`Found user: ${user.fullName} (ID: ${userId})`);
    console.log('--- THIS IS A DESTRUCTIVE OPERATION ---');
    console.log('WARNING: This will delete the user and all their listings and chats.');

    // 3. Delete all Rental Properties listed by this user
    console.log(`Deleting rental properties for user ${userId}...`);
    const propertyRes = await RentalProperty.deleteMany({ listedBy: userId });
    console.log(`Deleted ${propertyRes.deletedCount} rental properties.`);

    // 4. Delete all Chats this user is a part of
    console.log(`Deleting chats for user ${userId}...`);
    const chatRes = await Chat.deleteMany({ users: userId });
    console.log(`Deleted ${chatRes.deletedCount} chats.`);

    // 5. Delete the User
    console.log(`Deleting user document ${userId}...`);
    await User.findByIdAndDelete(userId);
    console.log('User document deleted successfully.');

    console.log('--- Deletion complete. ---');

  } catch (error) {
    console.error('An error occurred during the deletion process:', error);
  } finally {
    // 6. Disconnect from the database
    await mongoose.disconnect();
    console.log('Disconnected from database.');
  }
};

// Run the script
deleteUserByEmail();
