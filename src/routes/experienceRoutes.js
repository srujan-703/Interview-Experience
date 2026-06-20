// src/routes/experienceRoutes.js
const express = require("express");
const experienceController = require("../controllers/experienceController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

/**
 * Experience routes
 * Design Pattern: Front Controller Pattern
 * Security: All routes require authentication
 */

// Apply authentication middleware to ALL routes
router.use(protect);
// Get experiences - only for authenticated users
router.get("/", experienceController.getExperiences);
router.get("/company/:companyId", experienceController.getExperiencesByCompany);
router.get("/:id", experienceController.getExperienceById);

// Create, update, delete - only for authenticated users
router.post("/", experienceController.createExperience);
router.put("/:id", experienceController.updateExperience);
router.delete("/:id", experienceController.deleteExperience);
router.post("/:id/like", experienceController.likeExperience);

module.exports = router;
