const express = require("express");
const Menu = require("../models/Menu");
const { authMiddleware, requireRole } = require("../middleware/auth");

const router = express.Router();

/**
 * GET /api/menu
 * Get menu for a specific date and session
 */
router.get("/", async (req, res) => {
  try {
    const { date, sessionType } = req.query;
    const today = new Date().toISOString().split('T')[0];

    const filter = {
      date: date || today,
    };

    if (sessionType) {
      filter.sessionType = sessionType;
    }

    const menus = await Menu.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      menus,
      count: menus.length,
    });
  } catch (error) {
    console.error("Menu fetch error:", error);
    res.status(500).json({ error: "Failed to fetch menu" });
  }
});

/**
 * POST /api/menu
 * Create new menu (admin/staff only)
 */
router.post(
  "/",
  authMiddleware,
  requireRole("staff", "admin"),
  async (req, res) => {
    try {
      const { date, sessionType, items } = req.body;

      // Validate input
      if (!date || !sessionType || !items || !Array.isArray(items)) {
        return res.status(400).json({
          error: "Date, sessionType, and items array are required",
        });
      }

      // Check if menu already exists for this date and session
      const existingMenu = await Menu.findOne({ date, sessionType });
      if (existingMenu) {
        return res.status(400).json({
          error: "Menu already exists for this date and session",
        });
      }

      const menu = new Menu({
        date,
        sessionType,
        items,
        createdBy: req.user._id,
      });

      await menu.save();

      res.status(201).json({
        message: "Menu created successfully",
        menu,
      });
    } catch (error) {
      console.error("Menu creation error:", error);
      res.status(500).json({ error: "Failed to create menu" });
    }
  }
);

/**
 * PUT /api/menu/:id
 * Update menu (admin/staff only)
 */
router.put(
  "/:id",
  authMiddleware,
  requireRole("staff", "admin"),
  async (req, res) => {
    try {
      const { items } = req.body;

      if (!items || !Array.isArray(items)) {
        return res.status(400).json({
          error: "Items array is required",
        });
      }

      const menu = await Menu.findById(req.params.id);
      if (!menu) {
        return res.status(404).json({ error: "Menu not found" });
      }

      menu.items = items;
      await menu.save();

      res.json({
        message: "Menu updated successfully",
        menu,
      });
    } catch (error) {
      console.error("Menu update error:", error);
      res.status(500).json({ error: "Failed to update menu" });
    }
  }
);

/**
 * DELETE /api/menu/:id
 * Delete menu (admin/staff only)
 */
router.delete(
  "/:id",
  authMiddleware,
  requireRole("staff", "admin"),
  async (req, res) => {
    try {
      const menu = await Menu.findById(req.params.id);
      if (!menu) {
        return res.status(404).json({ error: "Menu not found" });
      }

      await Menu.findByIdAndDelete(req.params.id);

      res.json({
        message: "Menu deleted successfully",
      });
    } catch (error) {
      console.error("Menu deletion error:", error);
      res.status(500).json({ error: "Failed to delete menu" });
    }
  }
);

module.exports = router;
