const router = require("express").Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};

const publicUser = (u) => ({
  id: u._id,
  fullName: u.fullName,
  email: u.email,
  role: u.role,
  mustChangePassword: u.mustChangePassword,
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }
  const fail = () => res.status(401).json({
    message: "Invalid email or password. After 5 failed tries, wait 15 minutes.",
  });

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
  if (!user || !user.isActive || user.lockUntil > new Date()) return fail();

  // Count the attempt first, so many requests at once can't skip the limit
  const { failedLogins } = await User.findByIdAndUpdate(
    user._id, { $inc: { failedLogins: 1 } }, { returnDocument: "after" }
  );
  const correct = failedLogins <= 5 && (await bcrypt.compare(password, user.passwordHash));

  if (!correct) {
    if (failedLogins >= 5) {
      await User.updateOne({ _id: user._id },
        { failedLogins: 0, lockUntil: new Date(Date.now() + 15 * 60 * 1000) });
    }
    return fail();
  }

  await User.updateOne({ _id: user._id }, { failedLogins: 0, $unset: { lockUntil: 1 } });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "8h" });
  res.cookie("token", token, { ...cookieOptions, maxAge: 8 * 60 * 60 * 1000 });
  res.json({ user: publicUser(user) });
});

router.post("/change-password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== "string" || typeof newPassword !== "string" ||
      newPassword.length < 8 || Buffer.byteLength(newPassword) > 72) {
    return res.status(400).json({ message: "New password must be 8 to 72 characters" });
  }
  const user = await User.findById(req.user._id).select("+passwordHash");
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    return res.status(400).json({ message: "Current password is incorrect" });
  }
  if (currentPassword === newPassword) {
    return res.status(400).json({ message: "Choose a different password" });
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.mustChangePassword = false;
  await user.save();
  res.json({ user: publicUser(user) });
});

router.get("/me", requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

router.post("/logout", (req, res) => {
  res.clearCookie("token", cookieOptions);
  res.json({ message: "Logged out" });
});

module.exports = router;