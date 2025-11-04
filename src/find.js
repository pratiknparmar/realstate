const mongoose = require('mongoose');
const RentalProperty = require('./models/listingModal'); // Adjust path if needed
require("dotenv").config();

// --- IMPORTANT ---
// Replace this with your actual MongoDB connection string
const DB_CONNECTION_STRING = process.env.MONGO_URI;

/**
 * This is an async function that will run our script
 */
async function findPropertyScript() {
  try {
    // 1. Connect to the database
    console.log('Connecting to MongoDB...');
    await mongoose.connect(DB_CONNECTION_STRING);
    console.log('Successfully connected!');

    // 2. Define the location to search for
    const locationToFind = "20 Edgecliff Golfway, North York, ON, Canada";
    console.log(`Searching for property at: "${locationToFind}"`);

    // 3. Use findOne() to find the property
    const property = await RentalProperty.findOne({ location: locationToFind });

    // 4. Log the result
    if (property) {
      console.log('--- PROPERTY FOUND ---');
      console.log('Original streetName:', property.streetName);

      // --- UPDATE THE PROPERTY ---
      property.streetName = "20 Edgecliff Golfway";
      await property.save(); // Save the change to the database
      
      console.log('--- PROPERTY UPDATED ---');
      console.log('New streetName:', property.streetName);
      console.log(property); // Log the full updated property
      
    } else {
      console.log('--- NO PROPERTY FOUND ---');
      console.log(`No property found with the location: "${locationToFind}"`);
    }

  } catch (error) {
    // 5. Handle any errors
    console.error('--- SCRIPT FAILED ---');
    console.error(error.message);
  } finally {
    // 6. Always disconnect from the database
    console.log('Disconnecting from MongoDB...');
    await mongoose.disconnect();
    console.log('Disconnected.');
  }
}

// Run the script
findPropertyScript();

