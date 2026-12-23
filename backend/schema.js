// listingSchema: Joi validation schema for creating/updating a listing.
// These rules mirror backend/models/listing.js (Mongoose) and the new/edit
// forms; this server-side schema is the source of truth because client-side
// checks can be bypassed. Custom messages keep the same wording the forms
// already showed for each rule.
const Joi = require("joi");

const listingSchema = Joi.object({
  title: Joi.string().trim().min(3).max(80).required().messages({
    "any.required": "Title is required.",
    "string.base": "Title is required.",
    "string.empty": "Title is required.",
    "string.min": "Title must be between 3 and 80 characters.",
    "string.max": "Title must be between 3 and 80 characters."
  }),

  description: Joi.string().trim().min(20).max(1000).required().messages({
    "any.required": "Description is required.",
    "string.base": "Description is required.",
    "string.empty": "Description is required.",
    "string.min": "Description must be between 20 and 1000 characters.",
    "string.max": "Description must be between 20 and 1000 characters."
  }),

  image: Joi.string()
    .trim()
    .max(2048)
    .required()
    .custom((value, helpers) => {
      try {
        const url = new URL(value);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          return helpers.error("image.invalid");
        }
      } catch {
        return helpers.error("image.invalid");
      }
      return value;
    })
    .messages({
      "any.required": "Image URL is required.",
      "string.base": "Image URL is required.",
      "string.empty": "Image URL is required.",
      "string.max": "Image URL is too long (max 2048 characters).",
      "image.invalid": "Image must be a valid http:// or https:// URL."
    }),

  price: Joi.number().integer().min(1).max(10000000).required().messages({
    "any.required": "Price is required and must be a number.",
    "number.base": "Price is required and must be a number.",
    "number.integer": "Price must be a whole number of rupees (no decimals).",
    "number.min": "Price must be at least ₹1 per night.",
    "number.max": "Price cannot exceed ₹1,00,00,000 per night."
  }),

  location: Joi.string().trim().min(2).max(80).required().messages({
    "any.required": "Location is required.",
    "string.base": "Location is required.",
    "string.empty": "Location is required.",
    "string.min": "Location must be between 2 and 80 characters.",
    "string.max": "Location must be between 2 and 80 characters."
  }),

  country: Joi.string().trim().min(2).max(80).required().messages({
    "any.required": "Country is required.",
    "string.base": "Country is required.",
    "string.empty": "Country is required.",
    "string.min": "Country must be between 2 and 80 characters.",
    "string.max": "Country must be between 2 and 80 characters."
  })
});

module.exports = { listingSchema };
