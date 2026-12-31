const router = require("express").Router();
const mongoose = require("mongoose");
const Attendance = require("../models/Attendance");
const User = require("../models/User");
const { requireAuth, requireRole } = require("../middleware/auth");

router.use(requireAuth);
const employeeOnly = requireRole("employee");

const colomboDate = (date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(date);

// Group sessions by day and add up completed time
function summarise(records) {
  const days = {};
  for (const r of records) {
    const day = (days[r.workDate] ||= { date: r.workDate, sessions: [], ms: 0 });
    day.sessions.push({ checkIn: r.checkIn, checkOut: r.checkOut });
    if (r.checkOut) day.ms += r.checkOut - r.checkIn;
  }
  const list = Object.values(days).map(({ ms, ...day }) => ({
    ...day,
    totalMinutes: Math.floor(ms / 60000),
  }));
  return { days: list, totalMinutes: list.reduce((sum, d) => sum + d.totalMinutes, 0) };
}

router.post("/check-in", employeeOnly, async (req, res) => {
  const now = new Date(); // server time, never from the client
  try {
    const session = await Attendance.create({
      employee: req.user._id,
      workDate: colomboDate(now),
      checkIn: now,
    });
    res.status(201).json({ session });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "You are already checked in" });
    throw err;
  }
});

router.post("/check-out", employeeOnly, async (req, res) => {
  const session = await Attendance.findOneAndUpdate(
    { employee: req.user._id, isOpen: true },
    { checkOut: new Date(), isOpen: false },
    { returnDocument: "after" }
  );
  if (!session) return res.status(409).json({ message: "You are not checked in" });
  res.json({ session });
});

router.get("/me", employeeOnly, async (req, res) => {
  const records = await Attendance.find({ employee: req.user._id }).sort({ checkIn: 1 });
  const { days } = summarise(records);
  res.json({
    checkedIn: records.some((r) => r.isOpen),
    today: days.find((d) => d.date === colomboDate(new Date())) || null,
    history: days.reverse(),
  });
});

router.get("/report", requireRole("admin"), async (req, res) => {
  const { employee, month } = req.query;
  if (!mongoose.isValidObjectId(employee) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return res.status(400).json({ message: "Select an employee and a month" });
  }
  const user = await User.findOne({ _id: employee, role: "employee" });
  if (!user) return res.status(404).json({ message: "Employee not found" });
  const records = await Attendance.find({
    employee: user._id,
    workDate: { $gte: `${month}-01`, $lte: `${month}-31` },
  }).sort({ checkIn: 1 });
  res.json({ employee: user, month, ...summarise(records) });
});

module.exports = router;