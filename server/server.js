require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const app = express();
app.use(express.json());
app.use(cookieParser());

// Connect once, then reuse the connection
let connection;
const connectDB = () =>
  (connection ||= mongoose.connect(process.env.MONGODB_URI).catch((err) => {
    connection = null;
    throw err;
  }));

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use(async (req, res, next) => {
  await connectDB();
  next();
});
app.use("/api/auth", require("./routes/auth"));
app.use("/api/employees", require("./routes/employees"));
app.use("/api/attendance", require("./routes/attendance"));

app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? "Something went wrong" : "Invalid request" });
});

module.exports = app;

if (require.main === module) {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server on port ${port}`));
}