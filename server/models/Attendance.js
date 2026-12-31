const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  workDate: { type: String, required: true }, // YYYY-MM-DD in Sri Lanka time
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, default: null },
  isOpen: { type: Boolean, default: true },
});

// The database allows only one open session per employee
attendanceSchema.index({ employee: 1 }, { unique: true, partialFilterExpression: { isOpen: true } });
attendanceSchema.index({ employee: 1, workDate: 1 });

module.exports = mongoose.model("Attendance", attendanceSchema);