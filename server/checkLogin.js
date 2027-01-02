require("dotenv").config();
const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Database:", mongoose.connection.name);
  const users = await User.find();
  users.forEach((u) => console.log("-", u.email, u.role, u.isActive ? "active" : "deactivated"));

  const user = users.find((u) => u.email === process.argv[2]);
  if (!user) return console.log("Email not found in the list above");

  const password = crypto.randomBytes(9).toString("hex");
  user.passwordHash = await bcrypt.hash(password, 12);
  user.isActive = true;
  user.mustChangePassword = false;
  await user.save();

  const res = await fetch("https://lesstaxi-hr-iota.vercel.app/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: user.email, password }),
  });
  console.log("Live login test:", res.status, (await res.json()).message || "SUCCESS");
  console.log("PASSWORD:", password);
}

run().catch((err) => console.error(err.message)).finally(() => mongoose.disconnect());