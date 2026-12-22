const mongoose = require("mongoose");

// Single place for the MongoDB connection (used by the server and the seed script).
async function connectDB() {
  await mongoose.connect(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/explorarLust"
  );
}

module.exports = connectDB;
