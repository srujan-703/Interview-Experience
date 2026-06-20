// src/routes/authRoutes.js
const express = require("express");
const authController = require("../controllers/authController");

/**
 * Design Pattern: Front Controller Pattern
 * - Centralizes request handling for authentication domain
 * - Single entry point for auth-related requests
 */
const router = express.Router();
router.post("/register", authController.register);
router.post("/verify-otp", authController.verifyOTP);
router.post("/login", authController.login);

module.exports = router;
