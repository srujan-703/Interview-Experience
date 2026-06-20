// src/models/Company.js
const mongoose = require("mongoose");
const slugify = require("slugify");
const validator = require("validator");

// Constants for enums
const COMPANY_TYPES = ["Product", "Service"];
const INDUSTRIES = [
  "Technology",
  "Finance",
  "Healthcare",
  "Retail",
  "Manufacturing",
  "Consulting",
  "Education",
  "Other",
];

/**
 * Company Schema - Production Ready
 *
 * Design Patterns:
 * - Domain Model Pattern
 * - Single Responsibility Principle (handles company data only)
 */
const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      unique: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      required: [true, "Company type is required"],
      enum: COMPANY_TYPES,
      default: "Service",
    },
    industry: {
      type: String,
      required: [true, "Industry is required"],
      enum: INDUSTRIES,
    },
    logoUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => v && validator.isURL(v),
        message: "Invalid URL for logo",
      },
    },
    websiteUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => v && validator.isURL(v),
        message: "Invalid URL for website",
      },
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Pre-save hook to generate unique slug
// src/models/Company.js

companySchema.pre("save", async function () {
  if (!this.isModified("name")) return;

  const baseSlug = slugify(this.name, { lower: true, strict: true });
  let slug = baseSlug;
  let count = 1;

  while (await mongoose.models.Company.exists({ slug })) {
    slug = `${baseSlug}-${count}`;
    count += 1;
  }

  this.slug = slug;
});

// Export the model
const Company = mongoose.model("Company", companySchema);

module.exports = Company;
