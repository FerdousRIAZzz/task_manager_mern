require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const taskRoutes = require("./routes/tasks");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/taskmanager";

// Middleware
app.use(cors()); // allows the React frontend (different origin in dev) to call this API
app.use(express.json()); // parses incoming JSON request bodies into req.body

// Health check — useful for confirming the server is up during deployment/troubleshooting
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// Task CRUD routes, mounted under /api/tasks
app.use("/api/tasks", taskRoutes);

// Connect to MongoDB, then start the server only once the DB connection succeeds.
// This avoids the server accepting requests before it can actually talk to the database.
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
