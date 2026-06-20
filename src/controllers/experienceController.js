// src/controllers/experienceController.js
const mongoose = require("mongoose");
const experienceService = require("../services/experienceService");
const {
  UnauthorizedError,
  BadRequestError,
  NotFoundError,
} = require("../utils/errors");

module.exports = {
  /**
   * Create Experience
   */
  createExperience: async (req, res, next) => {
    try {
      if (!req.user?._id) {
        throw new UnauthorizedError("Please login to add a new experience");
      }

      const experience = await experienceService.createExperience(
        req.body,
        req.user._id,
      );

      return res.status(201).json({
        success: true,
        data: experience,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get All Experiences
   */
  getExperiences: async (req, res, next) => {
    try {
      const {
        companyId,
        year,
        result,
        difficultyRating,
        page = 1,
        limit = 10,
      } = req.query;

      const pageNumber = parseInt(page) > 0 ? parseInt(page) : 1;
      const limitNumber = parseInt(limit) > 0 ? parseInt(limit) : 10;

      const filter = {};

      if (companyId) {
        if (!mongoose.Types.ObjectId.isValid(companyId)) {
          throw new NotFoundError("Company ID not found .");
        }
        filter.companyId = companyId;
      }

      if (year) filter.year = parseInt(year);
      if (result) filter.result = result;
      if (difficultyRating)
        filter.difficultyRating = parseInt(difficultyRating);

      const results = await experienceService.getExperiences(
        filter,
        limitNumber,
        pageNumber,
      );

      return res.status(200).json({
        success: true,
        data: results.experiences,
        pagination: results.pagination,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get Experience By ID
   */
  getExperienceById: async (req, res, next) => {
    try {
      const { id } = req?.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new BadRequestError("Invalid Id , please enter a proper ID");
      }

      const experience = await experienceService.getExperienceById(id);
      if (!experience) {
        throw new NotFoundError("Experience not found");
      }

      return res.status(200).json({
        success: true,
        data: experience,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Update Experience
   */
  updateExperience: async (req, res, next) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return next(createError("Invalid experience ID", 400));
      }

      const experience = await experienceService.updateExperience(
        id,
        req.body,
        req.user._id,
      );

      return res.status(200).json({
        success: true,
        data: experience,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Delete Experience
   */
  deleteExperience: async (req, res, next) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return next(createError("Invalid experience ID", 400));
      }

      await experienceService.deleteExperience(id, req.user._id);

      return res.status(204).send(); // REST best practice
    } catch (error) {
      next(error);
    }
  },
  getExperiencesByCompany: async (req, res, next) => {
    try {
      const { companyId } = req.params;
      const { year, result, page = 1, limit = 10 } = req.query;

      const pageNumber = parseInt(page) > 0 ? parseInt(page) : 1;
      const limitNumber = parseInt(limit) > 0 ? parseInt(limit) : 10;

      const options = {};
      if (year) options.year = parseInt(year);
      if (result) options.result = result;

      const results = await experienceService.getExperiencesByCompany(
        companyId,
        options,
        limitNumber,
        pageNumber,
      );

      return res.status(200).json({
        success: true,
        data: results.experiences,
        pagination: results.pagination,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Like Experience
   */
  likeExperience: async (req, res, next) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return next(createError("Invalid experience ID", 400));
      }

      const result = await experienceService.likeExperience(id);

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
};
