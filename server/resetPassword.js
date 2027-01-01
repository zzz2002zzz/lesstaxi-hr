require("dotenv").config();
const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");

async function run() {
  const email = (process.argv[2] || "").toLowerCase();
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOne({ email, role: "employee" });
  if (!user) {
    console.log("Employee not found");
  } else {
    const password = crypto.randomBytes(9).toString("base64url");
    user.passwordHash = await bcrypt.hash(password, 12);
    user.mustChangePassword = true;
    await user.save();
    console.log("New temporary password:", password);
  }
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});