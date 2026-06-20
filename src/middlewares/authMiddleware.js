// src/middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { UnauthorizedError, ForbiddenError } = require("../utils/errors");

/**
 * Authentication & Authorization Middleware
 */

exports.protect = async (req, res, next) => {
  try {
    let token;

    // 1️⃣ Extract token safely
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(
        new UnauthorizedError("Please log in to access this resource"),
      );
    }

    // 2️⃣ Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3️⃣ Check if user exists
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(
        new UnauthorizedError(
          "User associated with this token no longer exists",
        ),
      );
    }

    // 4️⃣ Attach user and continue
    req.user = user;
    next();
  } catch (error) {
    return next(new UnauthorizedError("Invalid or expired token"));
  }
};

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    console.log(req);
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ForbiddenError("You do not have permission to perform this action"),
      );
    }
    next();
  };
};
