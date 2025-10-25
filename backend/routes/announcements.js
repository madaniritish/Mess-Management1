const express = require("express");
const Announcement = require("../models/Announcement");
const { authMiddleware, requireRole } = require("../middleware/auth");

const router = express.Router();

/**
 * GET /api/announcements
 * Get all active announcements
 */
router.get("/", async (req, res) => {
  try {
    const { targetAudience } = req.query;
    const now = new Date();

    const filter = {
      isActive: true,
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: now } }
      ]
    };

    if (targetAudience) {
      filter.targetAudience = { $in: [targetAudience, 'all'] };
    }

    const announcements = await Announcement.find(filter)
      .populate('createdBy', 'name email')
      .sort({ priority: -1, createdAt: -1 });

    res.json({
      announcements,
      count: announcements.length,
    });
  } catch (error) {
    console.error("Announcements fetch error:", error);
    res.status(500).json({ error: "Failed to fetch announcements" });
  }
});

/**
 * POST /api/announcements
 * Create new announcement (admin/staff only)
 */
router.post(
  "/",
  authMiddleware,
  requireRole("staff", "admin"),
  async (req, res) => {
    try {
      const { title, content, priority, targetAudience, expiresAt } = req.body;

      // Validate input
      if (!title || !content) {
        return res.status(400).json({
          error: "Title and content are required",
        });
      }

      const announcement = new Announcement({
        title,
        content,
        priority: priority || 'medium',
        targetAudience: targetAudience || 'all',
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        createdBy: req.user._id,
      });

      await announcement.save();

      res.status(201).json({
        message: "Announcement created successfully",
        announcement,
      });
    } catch (error) {
      console.error("Announcement creation error:", error);
      res.status(500).json({ error: "Failed to create announcement" });
    }
  }
);

/**
 * PUT /api/announcements/:id
 * Update announcement (admin/staff only)
 */
router.put(
  "/:id",
  authMiddleware,
  requireRole("staff", "admin"),
  async (req, res) => {
    try {
      const { title, content, priority, targetAudience, isActive, expiresAt } = req.body;

      const announcement = await Announcement.findById(req.params.id);
      if (!announcement) {
        return res.status(404).json({ error: "Announcement not found" });
      }

      if (title) announcement.title = title;
      if (content) announcement.content = content;
      if (priority) announcement.priority = priority;
      if (targetAudience) announcement.targetAudience = targetAudience;
      if (typeof isActive === 'boolean') announcement.isActive = isActive;
      if (expiresAt !== undefined) {
        announcement.expiresAt = expiresAt ? new Date(expiresAt) : null;
      }

      await announcement.save();

      res.json({
        message: "Announcement updated successfully",
        announcement,
      });
    } catch (error) {
      console.error("Announcement update error:", error);
      res.status(500).json({ error: "Failed to update announcement" });
    }
  }
);

/**
 * DELETE /api/announcements/:id
 * Delete announcement (admin/staff only)
 */
router.delete(
  "/:id",
  authMiddleware,
  requireRole("staff", "admin"),
  async (req, res) => {
    try {
      const announcement = await Announcement.findById(req.params.id);
      if (!announcement) {
        return res.status(404).json({ error: "Announcement not found" });
      }

      await Announcement.findByIdAndDelete(req.params.id);

      res.json({
        message: "Announcement deleted successfully",
      });
    } catch (error) {
      console.error("Announcement deletion error:", error);
      res.status(500).json({ error: "Failed to delete announcement" });
    }
  }
);

module.exports = router;
