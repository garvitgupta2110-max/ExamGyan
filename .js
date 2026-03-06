// Load environment variables FIRST
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const app = express();

// Check if MONGO_URI exists
if (!process.env.MONGO_URI) {
  console.error("❌ ERROR: MONGO_URI is not set in .env file");
  process.exit(1);
}

const MONGO_URI = process.env.MONGO_URI;
const PORT = process.env.PORT || 5001;

// MongoDB Connection
mongoose
  .connect(MONGO_URI, {
    serverSelectionTimeoutMS: 15000,
  })
  .then(() => {
    console.log("✅ MongoDB Connected Successfully");
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err.message);
  });

// Basic route
app.get("/", (req, res) => {
  res.send("🚀 Server is running and connected to MongoDB");
});

// Start server
app.listen(PORT, () => {
  console.log(`🌍 Server running at http://localhost:${PORT}`);
});
