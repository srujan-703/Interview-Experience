// src/services/authService.js
const User = require("../models/User");
const OTP = require("../models/OTP");
const jwt = require("jsonwebtoken");
const { UnauthorizedError } = require("../utils/errors");

/**
 * Generates a random 6-digit OTP code
 *
 * Design Pattern: Pure Function
 * - No side effects, deterministic output based on input
 * - Makes code more testable and predictable
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Register a new user and send OTP
 *
 * Design Pattern: Factory Method
 * - Creates and configures new User and OTP objects
 *
 * SOLID Principle: Single Responsibility
 * - Only handles user registration logic
 */
exports.registerUser = async (userData) => {
  const { email } = userData;

  // Check if user already exists
  let user = await User.findOne({ email });

  // Handle existing but unverified user
  if (user && !user.isVerified) {
    // Generate new OTP for existing user
    const otp = generateOTP();
    console.log("otp=", otp);

    // Store OTP in database
    await OTP.deleteMany({ email });
    const otpRecord = new OTP({
      email,
      otp,
    });

    await otpRecord.save();

    return {
      message: "Account exists but not verified. New verification code sent.",
      email,
      requiresVerification: true,
    };
  }

  // Handle existing verified user
  if (user) {
    throw new UnauthorizedError("User with this email already exists");
  }

  // Create new user
  user = new User({
    ...userData,
    isVerified: false,
  });
  await user.save();

  // Generate and store OTP
  await OTP.deleteMany({ email });
  const otp = generateOTP();
  console.log("OTP=", otp);
  const otpRecord = new OTP({
    email: user.email,
    otp,
  });
  await otpRecord.save();

  return {
    message: "Registration successful. Please verify your email.",
    email: user.email,
    requiresVerification: true,
  };
};

exports.verifyOTP = async (email, userEnteredOTP) => {
  // Find the most recent OTP for this email
  const otpRecord = await OTP.findOne({ email }).sort({ createdAt: -1 });
  // Validation chain
  if (!otpRecord) {
    throw new UnauthorizedError(
      "No OTP record is associated with the provided email",
    );
  }

  if (otpRecord.expiresAt < new Date()) {
    throw new UnauthorizedError(
      "verification code has expired , please request a new one",
    );
  }

  // Verify OTP using the instance method on OTP model
  const isValid = await otpRecord.verifyOTP(userEnteredOTP);
  if (!isValid) {
    throw new UnauthorizedError("invalid verification code");
  }

  // Find and update user to verified status
  const user = await User.findOne({ email });
  if (!user) {
    throw new UnauthorizedError("User not found");
  }

  user.isVerified = true;
  await user.save();

  // Generate JWT token for authentication
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "24h",
  });

  // Clean up used OTP for security
  await OTP.deleteOne({ _id: otpRecord._id });

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      isVerified: user.isVerified,
    },
  };
};

exports.loginUser = async (email, password) => {
  // **
  //  * Login user with email and password
  //  *
  //  * Design Pattern: Strategy Pattern - Encapsulates authentication logic
  //  * SOLID: Single Responsibility - Only handles login logic
  //  */
  const user = await User.findOne({ email });
  if (!user) {
    throw new UnauthorizedError("Invalid credentials");
  }
  if (user && !user.isVerified) {
    throw new UnauthorizedError("User not verified , please verify");
  }
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new UnauthorizedError("Invalid credentials");
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "24h",
  });
  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  };
};
