const express = require("express");
const Feedback = require("../models/Feedback");
const Attendance = require("../models/Attendance");
const { authMiddleware, requireRole } = require("../middleware/auth");
const { getTodayDate } = require("../utils/mealSession");

const router = express.Router();

/**
 * GET /api/feedback
 * Get all feedback (admin/staff only)
 */
router.get(
  "/",
  authMiddleware,
  requireRole("staff", "admin"),
  async (req, res) => {
    try {
      const { category, status, date } = req.query;

      const filter = {};
      if (category) filter.category = category;
      if (status) filter.status = status;
      if (date) filter.date = date;

      const feedback = await Feedback.find(filter)
        .populate('student', 'name studentId email')
        .populate('respondedBy', 'name email')
        .sort({ createdAt: -1 })
        .limit(100);

      res.json({
        feedback,
        count: feedback.length,
      });
    } catch (error) {
      console.error("Feedback fetch error:", error);
      res.status(500).json({ error: "Failed to fetch feedback" });
    }
  }
);

/**
 * POST /api/feedback
 * Submit feedback (students only)
 */
router.post(
  "/",
  authMiddleware,
  requireRole("student"),
  async (req, res) => {
    try {
      const { rating, category, comment, sessionType, isAnonymous } = req.body;

      // Validate input
      if (!rating || !category || !comment || !sessionType) {
        return res.status(400).json({
          error: "Rating, category, comment, and sessionType are required",
        });
      }

      if (rating < 1 || rating > 5) {
        return res.status(400).json({
          error: "Rating must be between 1 and 5",
        });
      }

      const today = getTodayDate();

      // Check if student has attended the session today
      const attendance = await Attendance.findOne({
        student: req.user._id,
        date: today,
        sessionType: sessionType,
      });

      if (!attendance) {
        return res.status(400).json({
          error: "You must attend the session to provide feedback",
        });
      }

      // Check if feedback already exists for this session
      const existingFeedback = await Feedback.findOne({
        student: req.user._id,
        date: today,
        sessionType: sessionType,
      });

      if (existingFeedback) {
        return res.status(400).json({
          error: "Feedback already submitted for this session",
        });
      }

      const feedback = new Feedback({
        student: req.user._id,
        rating,
        category,
        comment,
        sessionType,
        date: today,
        isAnonymous: isAnonymous || false,
      });

      await feedback.save();

      res.status(201).json({
        message: "Feedback submitted successfully",
        feedback,
      });
    } catch (error) {
      console.error("Feedback submission error:", error);
      res.status(500).json({ error: "Failed to submit feedback" });
    }
  }
);

/**
 * GET /api/feedback/my-feedback
 * Get student's own feedback
 */
router.get(
  "/my-feedback",
  authMiddleware,
  requireRole("student"),
  async (req, res) => {
    try {
      const feedback = await Feedback.find({ student: req.user._id })
        .sort({ createdAt: -1 })
        .limit(50);

      res.json({
        feedback,
        count: feedback.length,
      });
    } catch (error) {
      console.error("My feedback fetch error:", error);
      res.status(500).json({ error: "Failed to fetch your feedback" });
    }
  }
);

/**
 * PUT /api/feedback/:id/respond
 * Respond to feedback (admin/staff only)
 */
router.put(
  "/:id/respond",
  authMiddleware,
  requireRole("staff", "admin"),
  async (req, res) => {
    try {
      const { adminResponse, status } = req.body;

      if (!adminResponse) {
        return res.status(400).json({
          error: "Admin response is required",
        });
      }

      const feedback = await Feedback.findById(req.params.id);
      if (!feedback) {
        return res.status(404).json({ error: "Feedback not found" });
      }

      feedback.adminResponse = adminResponse;
      feedback.status = status || 'reviewed';
      feedback.respondedBy = req.user._id;

      await feedback.save();

      res.json({
        message: "Response added successfully",
        feedback,
      });
    } catch (error) {
      console.error("Feedback response error:", error);
      res.status(500).json({ error: "Failed to respond to feedback" });
    }
  }
);

/**
 * GET /api/feedback/stats
 * Get feedback statistics (admin/staff only)
 */
router.get(
  "/stats",
  authMiddleware,
  requireRole("staff", "admin"),
  async (req, res) => {
    try {
      const { date } = req.query;
      const filter = date ? { date } : {};

      const totalFeedback = await Feedback.countDocuments(filter);
      const avgRating = await Feedback.aggregate([
        { $match: filter },
        { $group: { _id: null, avgRating: { $avg: "$rating" } } }
      ]);

      const categoryStats = await Feedback.aggregate([
        { $match: filter },
        { $group: { _id: "$category", count: { $sum: 1 }, avgRating: { $avg: "$rating" } } }
      ]);

      const statusStats = await Feedback.aggregate([
        { $match: filter },
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ]);

      res.json({
        totalFeedback,
        averageRating: avgRating[0]?.avgRating || 0,
        categoryStats,
        statusStats,
      });
    } catch (error) {
      console.error("Feedback stats error:", error);
      res.status(500).json({ error: "Failed to fetch feedback statistics" });
    }
  }
);

module.exports = router;
