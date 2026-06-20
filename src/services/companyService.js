// src/services/companyService.js
const mongoose = require("mongoose");
const Company = require("../models/Company");
const {
  NotFoundError,
  ConflictError,
  BadRequestError,
} = require("../utils/errors");

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

module.exports = {
  createCompany: async (companyData) => {
    try {
      const company = new Company(companyData);
      await company.save();
      return company;
    } catch (error) {
      if (error.code === 11000 && error.keyPattern?.name) {
        throw new ConflictError("Company with this name already exists");
      }
      throw error;
    }
  },

  getCompanies: async (filters = {}, limit = DEFAULT_LIMIT, page = 1) => {
    const allowedFilters = ["type", "industry", "isVerified", "isActive"];
    const query = {};

    allowedFilters.forEach((field) => {
      if (filters[field] !== undefined) {
        query[field] = filters[field];
      }
    });

    limit = Math.min(limit, MAX_LIMIT);
    const skip = (page - 1) * limit;

    const [companies, total] = await Promise.all([
      Company.find(query).sort({ name: 1 }).skip(skip).limit(limit),
      Company.countDocuments(query),
    ]);

    return {
      data: companies,
      meta: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  },

  getCompany: async (identifier) => {
    const isValidId = mongoose.isValidObjectId(identifier);

    const company = isValidId
      ? await Company.findById(identifier)
      : await Company.findOne({ slug: identifier });

    if (!company) {
      throw new NotFoundError("Company not found");
    }

    return company;
  },

  updateCompany: async (id, updates) => {
    try {
      const allowedFields = [
        "name",
        "industry",
        "websiteUrl",
        "logoUrl",
        "description",
      ];

      const filteredUpdates = {};

      Object.keys(updates).forEach((key) => {
        if (allowedFields.includes(key)) {
          filteredUpdates[key] = updates[key];
        }
      });

      const company = await Company.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      });

      if (!company) {
        throw new NotFoundError("Company not found");
      }

      return company;
    } catch (error) {
      console.log(error);
      if (error.code === 11000 && error.keyPattern?.name) {
        throw new ConflictError("Company name already exists");
      }
      throw error;
    }
  },

  deleteCompany: async (id) => {
    const company = await Company.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true },
    );

    if (!company) {
      throw new NotFoundError("Company not found");
    }

    return company;
  },

  searchCompanies: async (query, limit = DEFAULT_LIMIT, page = 1) => {
    if (!query || query.trim() === "") {
      throw new BadRequestError("Search query is required");
    }

    limit = Math.min(limit, MAX_LIMIT);
    const skip = (page - 1) * limit;

    return Company.find(
      { $text: { $search: query } },
      { score: { $meta: "textScore" } },
    )
      .sort({ score: { $meta: "textScore" } })
      .skip(skip)
      .limit(limit);
  },
};
