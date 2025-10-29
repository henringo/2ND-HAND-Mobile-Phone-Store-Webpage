require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const path = require("path");
const adminRoutes = require('./routes/admin');
const session = require('express-session');

// Session middleware
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 15 * 60 * 1000 } // 15 minutes
}));

// Middleware
app.use(express.json());

// CORS configuration
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// Routes
app.use("/api/transaction", require("./routes/transaction"))
app.use("/api/user", require("./routes/user"));
app.use("/api/phone", require("./routes/phone"));
app.use("/api/review", require("./routes/review"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/cart", require("./routes/cart"));
app.use("/api/wishlist", require("./routes/wishlist"));
app.use('/api/admin', adminRoutes);
// Publish static images
app.use(
  "/phone_default_images",
  express.static(path.join(__dirname, "database/phone_default_images"))
);
app.use('/uploads/phones', express.static(path.join(__dirname, 'uploads/phones')));

// Simple route for testing
app.get("/", (req, res) => {
  res.send("Hello World!");
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

// Export the app
module.exports = app;
