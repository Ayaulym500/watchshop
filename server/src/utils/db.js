const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required");
  mongoose.set("strictQuery", true);

  await mongoose.connect(uri);
  console.log("✅ MongoDB connected");

  // Helpful dev logging
  mongoose.connection.on("error", (err) => console.error("MongoDB error:", err));
}

module.exports = { connectDB };
