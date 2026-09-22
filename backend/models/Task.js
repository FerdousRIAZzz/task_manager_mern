const mongoose = require("mongoose");

// Defines the shape of a "Task" document in MongoDB.
// Mongoose uses this schema to validate data before it's saved.
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: 200
    },
    description: {
      type: String,
      trim: true,
      default: ""
    },
    completed: {
      type: Boolean,
      default: false
    }
  },
  {
    // Automatically adds createdAt / updatedAt fields to every document
    timestamps: true
  }
);

module.exports = mongoose.model("Task", taskSchema);
