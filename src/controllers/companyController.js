// src/controllers/companyController.js
const companyService = require("../services/companyService");
const { BadRequestError } = require("../utils/errors");
/**
 * Company Controller
 * Responsibility:
 * - HTTP request/response handling only
 * - NO business logic
 * - NO manual error responses
 */
module.exports = {
  /**
   * POST /api/companies
   */
  createCompany: async (req, res, next) => {
    try {
      const company = await companyService.createCompany(req.body);
      res.status(201).json({
        success: true,
        data: company,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/companies
   */
  getCompanies: async (req, res, next) => {
    try {
      const { page = 1, limit = 10, ...filters } = req.query;

      const result = await companyService.getCompanies(
        filters,
        Number(limit),
        Number(page),
      );

      res.status(200).json({
        success: true,
        data: result.data,
        meta: result.meta,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/companies/:identifier
   */
  getCompany: async (req, res, next) => {
    try {
      const company = await companyService.getCompany(req.params.identifier);

      res.status(200).json({
        success: true,
        data: company,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PUT /api/companies/:id
   */
  updateCompany: async (req, res, next) => {
    try {
      if (!req.body || Object.keys(req.body).length === 0) {
        throw new BadRequestError("Update body cannot be empty");
      }
      const company = await companyService.updateCompany(
        req.params.id,
        req.body,
      );

      res.status(200).json({
        success: true,
        data: company,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/companies/:id
   */
  deleteCompany: async (req, res, next) => {
    try {
      const company = await companyService.deleteCompany(req.params.id);

      res.status(200).json({
        success: true,
        data: company,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/companies/search
   */
  searchCompanies: async (req, res, next) => {
    try {
      const { query, page = 1, limit = 10 } = req.query;

      const companies = await companyService.searchCompanies(
        query,
        Number(limit),
        Number(page),
      );

      res.status(200).json({
        success: true,
        count: companies.length,
        message:
          companies.length === 0
            ? "No companies found"
            : "Companies retrieved successfully",
        data: companies,
      });
    } catch (error) {
      next(error);
    }
  },
};
