const path = require("node:path");
require("dotenv").config({ path: path.resolve(__dirname, "../../../../server/.env") });

const mongoose = require("mongoose");
const User = require("../../../Member-04/backend/models/User");

async function promoteAdmin() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) {
    throw new Error("Usage: npm run promote:admin -- member@example.com");
  }
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from server/.env.");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("No account exists with that email. Register the account first.");
  }

  user.role = "admin";
  await user.save();
  process.stdout.write("Admin access granted to " + user.email + ".\n");
}

promoteAdmin()
  .catch(error => {
    process.stderr.write(error.message + "\n");
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
