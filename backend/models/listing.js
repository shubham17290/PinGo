const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 80,
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 20,
    maxlength: 1000,
  },
  image: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2048,
    validate: {
      validator: (v) => {
        try {
          const u = new URL(v);
          return u.protocol === "http:" || u.protocol === "https:";
        } catch {
          return false;
        }
      },
      message: "Image must be a valid http:// or https:// URL.",
    },
  },
  price: {
    type: Number,
    required: true,
    min: 1,
    max: 10000000,
    validate: {
      validator: (v) => Number.isInteger(v),
      message: "Price must be a whole number of rupees.",
    },
  },
  location: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 80,
  },
  country: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 80,
  },
}, { timestamps: true });

const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;
