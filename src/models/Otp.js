// src/models/OTP.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

/**
 * OTP Schema - For email verification
 *
 * Design Pattern: Domain Model Pattern
 * - Encapsulates data and behavior related to OTP in a single entity
 *
 * SOLID Principle: Single Responsibility Principle
 * - This model is only responsible for OTP-related concerns
 */
const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    otp: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      default: function () {
        // OTPs valid for 10 minutes
        return new Date(Date.now() + 1 * 60 * 1000);
      },
    },
  },
  {
    timestamps: true,
  },
);

/**
 * Pre-save middleware to hash OTP
 *
 * Design Pattern: Observer Pattern
 * - Hooks into the save event to perform actions before saving
 *
 * Security Best Practice: One-way hashing for sensitive data
 */
otpSchema.pre("save", async function (next) {
  // Only hash if OTP is modified
  if (!this.isModified("otp")) return;

  try {
    // Use fewer rounds (8) since OTPs are short-lived
    // Performance optimization without sacrificing security
    const salt = await bcrypt.genSalt(8);
    this.otp = await bcrypt.hash(this.otp, salt);
  } catch (error) {
    next(error);
  }
});

/**
 * Method to verify OTP input
 *
 * Design Pattern: Strategy Pattern
 * - Encapsulates the verification algorithm
 *
 * SOLID Principle: Open/Closed Principle
 * - We can extend verification behavior without modifying this code
 */
otpSchema.methods.verifyOTP = async function (candidateOTP) {
  return await bcrypt.compare(candidateOTP, this.otp);
};

/**
 * Automatic cleanup using MongoDB TTL index
 *
 * Design Pattern: Self-Management Pattern
 * - The collection manages its own cleanup without external processes
 */
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const OTP = mongoose.model("OTP", otpSchema);

module.exports = OTP;
