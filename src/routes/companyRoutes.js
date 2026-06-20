// src/routes/companyRoutes.js
const express = require("express");
const companyController = require("../controllers/companyController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const router = express.Router();

/**
 * Company routes
 * Design Pattern: Front Controller Pattern - Routes requests to appropriate handlers
 */

// Search must be defined before the :identifier route to avoid conflicts
router.get("/search", companyController.searchCompanies);

// Public routes
router.get("/", companyController.getCompanies);
router.get("/:identifier", companyController.getCompany);

// Protected routes (require authentication)
router.use(protect); // Middleware to require authentication

// Admin only routes
router.post("/", companyController.createCompany);
router.put("/:id", companyController.updateCompany);
router.delete("/:id", companyController.deleteCompany);

module.exports = router;
