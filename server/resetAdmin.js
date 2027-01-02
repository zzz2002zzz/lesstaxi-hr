require("dotenv").config();
const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const admin = await User.findOne({ role: "admin" });
  if (!admin) {
    console.log("Admin not found");
  } else {
    const password = crypto.randomBytes(12).toString("base64url");
    admin.passwordHash = await bcrypt.hash(password, 12);
    admin.mustChangePassword = false;
    await admin.save();
    console.log("Admin email:", admin.email);
    console.log("New admin password:", password);
  }
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});