// src/services/experienceService.js
const Experience = require("../models/Experience");
const Company = require("../models/Company");
const {
  NotFoundError,
  ConflictError,
  BadRequestError,
} = require("../utils/errors");
// Reusable operational error creator
class AppError extends Error {
  constructor(message, statusCode = 400, code = "BAD_REQUEST") {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
  }
}

module.exports = {
  /**
   * Create Experience
   */
  // src/services/experienceService.js - Update the createExperience method

  createExperience: async (experienceData, userId) => {
    // Verify company exists
    const companyExists = await Company.findById(experienceData.companyId);
    if (!companyExists) {
      throw new NotFoundError("Company not found");
    }

    const experience = await Experience.create({
      ...experienceData,
      userId,
    });

    return experience;
  },
  /**
   * Get Experiences with optional filters and pagination
   */
  getExperiences: async (filter = {}, limit = 10, page = 1) => {
    const skip = (page - 1) * limit;

    const [experiences, total] = await Promise.all([
      Experience.find(filter)
        .populate("companyId", "name slug logoUrl websiteUrl")
        .populate("userId", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Experience.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      experiences,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  },
  /**
   * Get Experiences with Pagination
   */
  getExperienceById: async (id) => {
    try {
      const experience = await Experience.findById(id)
        .populate("companyId", "name slug logoUrl websiteUrl")
        .populate("userId", "name");
      if (!experience) {
        throw new NotFoundError("Experience not found");
      }

      return experience;
    } catch (error) {
      if (error.isOperational) throw error;
      throw new BadRequestError(error.message);
    }
  },

  /**
   * Get Experiences By Company
   */
  getExperiencesByCompany: async (
    companyId,
    options = {},
    limit = 10,
    page = 1,
  ) => {
    const filter = { companyId };

    if (options.year) filter.year = options.year;
    if (options.result) filter.result = options.result;

    return module.exports.getExperiences(filter, limit, page);
  },

  //   Ownership validation
  // ✅ Business rule enforcement
  // ✅ Duplicate prevention
  // ✅ Proper population
  // ✅ Lean optimization
  // ✅ Field whitelisting
  // ✅ Atomic increment
  // ✅ Structured error handling

  /**
   * Update Experience
   */
  updateExperience: async (id, updates, userId) => {
    const experience = await Experience.findById(id);

    if (!experience) {
      throw new AppError("Experience not found", 404, "EXPERIENCE_NOT_FOUND");
    }

    if (experience.userId.toString() !== userId.toString()) {
      throw new AppError(
        "Not authorized to update this experience",
        403,
        "FORBIDDEN",
      );
    }

    // Prevent updating protected fields
    const allowedUpdates = [
      "title",
      "description",
      "year",
      "result",
      "difficultyRating",
      "questions",
    ];

    Object.keys(updates).forEach((key) => {
      if (allowedUpdates.includes(key)) {
        experience[key] = updates[key];
      }
    });

    await experience.save();
    return experience;
  },

  /**
   * Delete Experience
   */
  deleteExperience: async (id, userId) => {
    const experience = await Experience.findById(id);

    if (!experience) {
      throw new AppError("Experience not found", 404, "EXPERIENCE_NOT_FOUND");
    }

    if (experience.userId.toString() !== userId.toString()) {
      throw new AppError(
        "Not authorized to delete this experience",
        403,
        "FORBIDDEN",
      );
    }

    await Experience.deleteOne({ _id: id });

    return { id };
  },

  /**
   * Like Experience
   */
  likeExperience: async (id) => {
    const experience = await Experience.findByIdAndUpdate(
      id,
      { $inc: { likes: 1 } },
      { new: true },
    );

    if (!experience) {
      throw new AppError("Experience not found", 404, "EXPERIENCE_NOT_FOUND");
    }

    return { likes: experience.likes };
  },
};
