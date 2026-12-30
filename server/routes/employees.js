const router = require("express").Router();
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const User = require("../models/User");
const { requireAuth, requireRole } = require("../middleware/auth");

router.use(requireAuth, requireRole("admin"));

const FIELDS = ["employeeId", "fullName", "email", "phone", "department", "designation"];

// Accept only known fields, and check each one
function validate(body = {}) {
  const data = {};
  for (const field of FIELDS) {
    const value = body[field];
    if (typeof value !== "string" || !value.trim()) return { error: `${field} is required` };
    if (value.length > 100) return { error: `${field} is too long` };
    data[field] = value.trim();
  }
  data.email = data.email.toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(data.email)) return { error: "Invalid email" };
  if (!/^\+?[0-9 -]{7,20}$/.test(data.phone)) return { error: "Invalid phone number" };
  return { data };
}

const notFound = (res) => res.status(404).json({ message: "Employee not found" });
const duplicate = (res) => res.status(409).json({ message: "Employee ID or email already exists" });

async function findEmployee(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return User.findOne({ _id: id, role: "employee" });
}

router.post("/", async (req, res) => {
  const { data, error } = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  const temporaryPassword = crypto.randomBytes(9).toString("base64url");
  try {
    const user = await User.create({
      ...data,
      passwordHash: await bcrypt.hash(temporaryPassword, 12),
    });
    const employee = user.toObject();
    delete employee.passwordHash;
    res.status(201).json({ employee, temporaryPassword });
  } catch (err) {
    if (err.code === 11000) return duplicate(res);
    throw err;
  }
});

router.get("/", async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const filter = { role: "employee" };
  if (search) {
    const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.fullName = { $regex: safe, $options: "i" };
  }
  res.json({ employees: await User.find(filter).sort({ fullName: 1 }) });
});

router.get("/:id", async (req, res) => {
  const employee = await findEmployee(req.params.id);
  if (!employee) return notFound(res);
  res.json({ employee });
});

router.put("/:id", async (req, res) => {
  const employee = await findEmployee(req.params.id);
  if (!employee) return notFound(res);
  const { data, error } = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  try {
    employee.set(data);
    await employee.save();
    res.json({ employee });
  } catch (err) {
    if (err.code === 11000) return duplicate(res);
    throw err;
  }
});

router.patch("/:id/deactivate", async (req, res) => {
  const employee = await findEmployee(req.params.id);
  if (!employee) return notFound(res);
  employee.isActive = false;
  await employee.save();
  res.json({ employee });
});

module.exports = router;