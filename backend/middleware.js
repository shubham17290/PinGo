// validateListing middleware: picks/cleans the listing fields from req.body,
// validates them against the Joi listingSchema (backend/schema.js), then either
// re-renders the form with errors (400, entered values preserved) or stores the
// cleaned data on req.listingData and calls next(). Used by POST /listings and
// PUT /listings/:id so both routes share one strict validation path.
const { listingSchema } = require("./schema.js");

// pickListing(body): picks and cleans the listing fields from the request body
function pickListing(body = {}) {
  // Coerce every text field to a trimmed string so non-string input
  // (numbers/objects from a JSON body) can't reach Mongoose casting
  // and surface as a plain 500 instead of a form validation error.
  const str = (v) => (v === undefined || v === null ? "" : String(v).trim());
  return {
    title: str(body.title),
    description: str(body.description),
    image: str(body.image),
    price:
      body.price === "" || body.price === undefined || body.price === null
        ? undefined
        : Number(body.price),
    location: str(body.location),
    country: str(body.country)
  };
}

function validateListing(req, res, next) {
  const data = pickListing(req.body);
  const { error } = listingSchema.validate(data, { abortEarly: false });
  if (error) {
    const errors = [...new Set(error.details.map((detail) => detail.message))];
    // NaN price would render value="NaN"; blank it for the form.
    const listing = {
      ...data,
      price: Number.isFinite(data.price) ? data.price : ""
    };
    if (req.params.id) {
      return res.status(400).render("listings/edit.ejs", {
        listing: { ...listing, _id: req.params.id },
        errors
      });
    }
    return res.status(400).render("listings/new.ejs", { listing, errors });
  }
  req.listingData = data;
  next();
}

module.exports = { validateListing };
