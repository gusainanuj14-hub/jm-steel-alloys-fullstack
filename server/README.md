# JM Metal & Alloys — Server

Express.js + TypeScript REST API backing the JM Metal & Alloys storefront and admin dashboard.

## Stack
Node.js · Express.js · TypeScript · MongoDB/Mongoose · JWT (access + rotating refresh tokens) · bcrypt · Multer · Nodemailer · Helmet · express-rate-limit · CORS · Morgan

## Setup

```bash
npm install
cp .env.example .env     # fill in real secrets before running in any shared environment
npm run seed              # creates the first admin user, sample categories/products/industries/testimonials
npm run dev                # starts on http://localhost:5000 with ts-node + nodemon
```

The seed script (`src/scripts/seed.ts`) is idempotent for the admin user and settings — it skips creating them if they already exist, so it's safe to re-run.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start in watch mode (nodemon + ts-node) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled build (`dist/server.js`) — used in production/Docker |
| `npm run seed` | Seed the database with an admin user and sample content |
| `npm run lint` | ESLint over `src/` |
| `npm run typecheck` | `tsc --noEmit` |

## Folder Structure

```
src/
├── config/          env.ts (typed env access), db.ts (Mongo connection)
├── models/           Admin, Product, Category, Industry, Testimonial,
│                     ContactEnquiry, QuoteRequest, Settings
├── controllers/      one file per resource — thin, validation-already-done handlers
├── routes/           Express routers, wired together in routes/index.ts
├── middleware/        auth (JWT + RBAC), csrf, xss, rateLimiter, upload (Multer),
│                     validate (express-validator wrapper), errorHandler
├── utils/             jwt.ts, mailer.ts, ApiError, ApiResponse, asyncHandler,
│                     validators/ (per-resource express-validator chains)
└── scripts/seed.ts
```

## Authentication

- **Access token**: short-lived JWT (default 15 min), sent as `Authorization: Bearer <token>`.
- **Refresh token**: longer-lived JWT (default 7 days), stored in an **httpOnly cookie** and rotated on every use (old token is revoked the moment a new one is issued).
- **Roles**: `super_admin`, `admin`, `editor` — enforced per-route via `restrictTo(...roles)` middleware.

## Security Notes

- **CSRF**: only relevant to the cookie-based refresh flow (`POST /api/auth/refresh`). The server issues a `csrfToken` cookie; the client must echo it back in an `x-csrf-token` header on any mutating request that relies on the refresh cookie. Bearer-token requests (the normal dashboard flow) are unaffected.
- **XSS**: every request body/query/param passes through a sanitizer (`middleware/xss.ts`) that strips `<script>`/`<iframe>` tags, inline event handlers, and `javascript:` URIs, on top of per-field `.escape()` in the public-form validators.
- **NoSQL injection**: `express-mongo-sanitize` strips `$`-prefixed keys and dotted paths from incoming data.
- **Rate limiting**: a global limiter on all of `/api`, plus a tighter limiter on `/api/contact` and `/api/quote` and on `/api/auth/login` to slow down brute-force/spam attempts.

## File Uploads

Handled by Multer, written to `uploads/<products|industries|testimonials|brochures>/`. Max size and allowed types are enforced in `middleware/upload.ts`. In Docker, this directory is a named volume (`server_uploads`) so uploads persist across container restarts/rebuilds.

## Email

Nodemailer sends two emails per contact/quote submission: an admin notification and a customer confirmation, using the HTML templates in `utils/mailer.ts`. Configure `SMTP_*` and `EMAIL_FROM` in `.env`. Gmail works with an [App Password](https://support.google.com/accounts/answer/185833) if 2FA is enabled.

## Database Configuration

`MONGO_URI` in `.env` controls the connection string. Locally this can point at `mongodb://localhost:27017/jm_metal_alloys`; in Docker Compose it points at the `mongo` service with the app-scoped user created by `mongo-init/init-mongo.js`.

See the root [`DEPLOYMENT.md`](../DEPLOYMENT.md) for production setup, and [`docs/API_DOCUMENTATION.md`](./docs/API_DOCUMENTATION.md) for the full endpoint reference.
