
import express from "express";
import mongoose from "mongoose";
import Assignment from "../models/Assignment.js";

const router = express.Router();

const allowedStatuses = [
  "Pending",
  "In Progress",
  "Completed"
];

// Validate assignment data
const validateAssignment = (data) => {
  const { title, subject, dueDate, status } = data;

  if (
    typeof title !== "string" ||
    !title.trim()
  ) {
    return "Assignment title is required.";
  }

  if (
    typeof subject !== "string" ||
    !subject.trim()
  ) {
    return "Subject is required.";
  }

  if (!dueDate || isNaN(Date.parse(dueDate))) {
    return "Please provide a valid due date.";
  }

  if (
    status !== undefined &&
    !allowedStatuses.includes(status)
  ) {
    return "Invalid assignment status.";
  }

  return null;
};

// GET: Fetch all assignments
router.get("/", async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: assignments
    });

  } catch (error) {
    console.error("Fetch error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch assignments."
    });
  }
});

// POST: Add assignment
router.post("/", async (req, res) => {
  try {
    const validationError = validateAssignment(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const { title, subject, description, dueDate, status } = req.body;

    const assignment = await Assignment.create({
      title: title.trim(),
      subject: subject.trim(),
      description: description || "",
      dueDate,
      status: status || "Pending"
    });

    res.status(201).json({
      success: true,
      message: "Assignment created successfully.",
      data: assignment
    });

  } catch (error) {
    console.error("Create error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to create assignment."
    });
  }
});

// PUT: Update assignment
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID."
      });
    }

    const validationError = validateAssignment(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const { title, subject, description, dueDate, status } = req.body;

    const updatedAssignment = await Assignment.findByIdAndUpdate(
      id,
      {
        title: title.trim(),
        subject: subject.trim(),
        description: description || "",
        dueDate,
        status
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedAssignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Assignment updated successfully.",
      data: updatedAssignment
    });

  } catch (error) {
    console.error("Update error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update assignment."
    });
  }
});

// DELETE: Delete assignment
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID."
      });
    }

    const deletedAssignment = await Assignment.findByIdAndDelete(id);

    if (!deletedAssignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Assignment deleted successfully."
    });

  } catch (error) {
    console.error("Delete error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete assignment."
    });
  }
});

export default router;
