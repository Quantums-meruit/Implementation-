const mongoose = require("mongoose");

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MONGODB_URI is not set; starting API without database connection.");
    return false;
  }

  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);

  if (process.env.SEED_DEMO_DATA === "true") {
    const seedDemoData = require("./seedDemoData");
    await seedDemoData();
  }

  return true;
}

module.exports = connectDatabase;