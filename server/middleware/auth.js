const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function requireAuth(req, res, next) {
  let payload;
  try {
    payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Please log in" });
  }
  const user = await User.findById(payload.id);
  if (!user || !user.isActive) {
    return res.status(401).json({ message: "Please log in" });
  }
  req.user = user;
  next();
}

// Use after requireAuth on all admin and attendance routes
function requireRole(role) {
  return (req, res, next) => {
    if (req.user.mustChangePassword) {
      return res.status(403).json({ message: "Change your temporary password first" });
    }
    if (req.user.role !== role) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };