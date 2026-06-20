// src/middlewares/errorHandler.js
module.exports = (err, req, res, next) => {
  // Operational errors (custom AppErrors)
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        code: err.code,
      },
    });
  }

  // Mongoose Validation Error
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      error: {
        message: errors.join(", "),
        code: "VALIDATION_ERROR",
      },
    });
  }

  // Mongo Duplicate Key Error
  if (err.code === 11000) {
    // Specific compound index for Experience
    if (err.keyPattern?.userId && err.keyPattern?.companyId) {
      return res.status(409).json({
        success: false,
        error: {
          message:
            "You have already shared an interview experience for this company.",
          code: "EXPERIENCE_ALREADY_EXISTS",
        },
      });
    }

    // Generic duplicate fallback
    return res.status(409).json({
      success: false,
      error: {
        message: "Duplicate value entered. This record already exists.",
        code: "DUPLICATE_KEY",
      },
    });
  }

  // JWT Errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      error: {
        message: "Invalid token",
        code: "INVALID_TOKEN",
      },
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      error: {
        message: "Token expired",
        code: "TOKEN_EXPIRED",
      },
    });
  }

  // Unknown / unexpected errors
  console.error("Unexpected Error:", err);
  res.status(500).json({
    success: false,
    error: {
      message: "Internal Server Error",
      code: "INTERNAL_SERVER_ERROR",
    },
  });
};
