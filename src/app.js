const express = require("express");
const cors = require("cors");
const mongoose = require('mongoose');
const bodyParser = require("body-parser");
require("dotenv").config();
const dbConnect = require("./config/dbConnect");
const passport = require('./config/passport');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();
const locationRoutes = require('./routes/locationRoutes');


const rentalRoutes = require('./routes/rentalPropertyRoutes');
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const adminRoutes = require('./routes/adminRoutes')



const app = express();
dbConnect();
const PORT = process.env.PORT || 5000;
app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(helmet()); // Security headers
app.use(morgan('dev')); // Logging
// CORS setup - Configure for your Next.js frontend
app.use(
    cors({
        origin: [process.env.FRONTEND_URL, 'http://localhost:3000','http://192.168.29.39:3000'],
        credentials: true,
    })
);
// Session configuration (needed for Passport)
app.use(
    session({
        secret: process.env.SESSION_SECRET || 'your-secret-key',
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000, // 24 hours
        },
    })
);

// Initialize Passport
app.use(passport.initialize());




app.use('/api/auth', authRoutes);
app.use('/api/rentals', rentalRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/admin',adminRoutes);
// Add this line where you register other routes
app.use('/api/locations', locationRoutes);


// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});