// src/controllers/authController.js
const authService = require("../services/authService");
const { AppError, BadRequestError } = require("../utils/errors");

/**
 * User registration controller (if not already implemented)
 *
 * Design Pattern: Adapter Pattern
 * - Adapts HTTP request/response to service layer
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const result = await authService.registerUser({ name, email, password });

    res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * OTP verification controller
 *
 * Design Pattern: Adapter Pattern
 * - Translates between HTTP and service layers
 * - Separates HTTP concerns from business logic
 *
 * SOLID Principle: Interface Segregation
 * - Each controller method has a focused purpose
 */
exports.verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      throw new BadRequestError("Email and OTP are required", 400);
    }

    // Call service layer
    const result = await authService.verifyOTP(email, otp);

    // Success response
    res.status(200).json({
      success: true,
      message: "Email verified successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    // Basic validation - follows Fail Fast principle
    if (!email || !password) {
      throw new AppError("Email and password are required", 400);
    }

    const result = await authService.loginUser(email, password);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    // Pass to global error handler instead of handling here
    // This allows centralized error handling
    next(error);
  }
};
