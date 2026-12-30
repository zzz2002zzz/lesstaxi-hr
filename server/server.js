require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));

const port = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(port, () => console.log(`Server on port ${port}`));
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });