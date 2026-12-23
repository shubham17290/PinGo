# PinGo

**Find your next escape.** PinGo is a travel-stay listings app where people
list cabins, villas, treehouses and beach stays — and travellers can browse,
search, save favourites, and ask an AI travel buddy for help choosing.

![Landing page](screenshots/landing.png)

## Screenshots

### Browse stays

![Listings grid with search and sort](screenshots/listings.png)

### Listing detail

![Listing detail page](screenshots/listing-detail.png)

### List a stay

![New listing form](screenshots/new-listing.png)

### Travel Buddy (AI chat)

![Travel Buddy chat panel open](screenshots/buddy-chat.png)

## Features

- **Browse & search** stays by title, description, location or country, with
  popular-search shortcuts and client-side sorting (price / name).
- **Full CRUD for listings** — create, view, edit and delete stays, with
  related stays on the detail page.
- **Wishlist** — tap the heart on any card to save it on your device
  (localStorage).
- **Server-side validation** with [Joi](https://joi.dev/) — the same rules
  are mirrored in the Mongoose schema and in the HTML forms, but the
  server-side Joi schema is the source of truth.
- **Travel Buddy** — an AI chat widget grounded in the actual listings,
  powered by OpenRouter. The API key stays on the server, requests are
  rate-limited (15/minute/IP), and answers only use real listing data.
- **Dark / light theme**, toast notifications, image preview while listing,
  and a fully responsive Bootstrap layout.

## Validation rules

| Field       | Rules                                                  |
| ----------- | ------------------------------------------------------ |
| Title       | Required, 3–80 characters                              |
| Description | Required, 20–1000 characters                           |
| Image       | Required, valid `http://`/`https://` URL, max 2048     |
| Price       | Required, whole rupees only, ₹1 – ₹1,00,00,000         |
| Location    | Required, 2–80 characters                              |
| Country     | Required, 2–80 characters                              |

## Tech stack

| Layer    | Technology                                             |
| -------- | ------------------------------------------------------ |
| Runtime  | Node.js, Express 5                                     |
| Database | MongoDB with Mongoose                                  |
| Views    | EJS with ejs-mate, Bootstrap 5, Font Awesome           |
| Validate | Joi (request/schema), Mongoose validators (safety net) |
| AI chat  | OpenRouter API (server-side only)                      |

## Getting started

### Prerequisites

- Node.js 20+
- MongoDB running locally, **or** a MongoDB Atlas connection string

### Setup

```bash
git clone https://github.com/shubham17290/PinGo.git
cd PinGo
npm install
```

Create a `.env` file in the project root:

```env
# Required: MongoDB connection string (defaults to mongodb://127.0.0.1:27017/pingo)
MONGODB_URI=mongodb://127.0.0.1:27017/pingo

# Optional: server port (default 8080)
PORT=8080

# Optional: enables the Travel Buddy chat
OPENROUTER_API_KEY=your_openrouter_key_here
OPENROUTER_MODEL=openrouter/auto
APP_URL=http://localhost:8080
```

Seed the database with sample listings, then start the server:

```bash
npm run seed   # first time only — replaces all listings with sample data
npm start
```

Open **http://localhost:8080** in your browser.

## Scripts

| Command       | Description                                        |
| ------------- | -------------------------------------------------- |
| `npm start`   | Start the server (`node backend/app.js`)           |
| `npm run seed`| Replace all listings with sample data              |
| `npm test`    | Syntax-check all backend and frontend JS files     |

## Project structure

```text
backend/
  app.js            Express app, routes, buddy chat API
  schema.js         Joi validation schema for listings
  middleware.js     Listing validation middleware (pick + validate)
  config/db.js      MongoDB connection
  models/listing.js Mongoose listing schema
  seed/             Sample data + seed script
  utils/            ExpressError, wrapAsync helpers
frontend/
  views/            EJS pages (layouts, listings, partials)
  public/           CSS and client-side JS
screenshots/        Images used in this README
```

## API

| Method | Route             | Description                                  |
| ------ | ----------------- | -------------------------------------------- |
| POST   | `/api/buddy/chat` | Chat with the Travel Buddy (`{ messages }`)  |

All other routes are server-rendered pages: `/`, `/listings`,
`/listings/new`, `/listings/:id`, `/listings/:id/edit`.
