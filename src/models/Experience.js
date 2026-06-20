// src/models/Experience.js
const mongoose = require("mongoose");

/**
 * Interview Round Schema - Nested schema for interview rounds
 * Contains details about each interview stage
 */
const roundSchema = new mongoose.Schema(
  {
    roundNumber: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        "Technical",
        "HR",
        "Managerial",
        "Group Discussion",
        "Assignment",
        "Other",
      ],
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    questions: [
      {
        type: String,
        trim: true,
      },
    ],
    tips: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
); // Don't create separate IDs for rounds

/**
 * Experience Schema - For storing interview experiences
 *
 * Design Pattern: Domain Model Pattern
 * SOLID: Single Responsibility Principle - Only handles experience data
 */
const experienceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    year: {
      type: Number,
      required: true,
      validate: {
        validator: function (value) {
          return value >= 2000 && value <= new Date().getFullYear();
        },
        message: "Year must be valid and not in the future",
      },
    },
    position: {
      type: String,
      required: true,
      trim: true,
    },
    result: {
      type: String,
      required: true,
      enum: ["Selected", "Rejected", "On-hold", "Withdrew", "Pending"],
    },
    difficultyRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    rounds: {
      type: [roundSchema],
      validate: {
        validator: function (rounds) {
          return rounds.length > 0;
        },
        message: "At least one interview round is required",
      },
    },
    overallExperience: {
      type: String,
      required: true,
      trim: true,
    },
    likes: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

// Create indexes for common query patterns
experienceSchema.index({ companyId: 1, year: 1 }); // Filter by company and year
experienceSchema.index({ userId: 1 }); // Find user's experiences
experienceSchema.index({ difficultyRating: 1 }); // Filter/sort by difficulty

// Ensure one experience per user per company
experienceSchema.index({ userId: 1, companyId: 1 }, { unique: true });

const Experience = mongoose.model("Experience", experienceSchema);

module.exports = Experience;
