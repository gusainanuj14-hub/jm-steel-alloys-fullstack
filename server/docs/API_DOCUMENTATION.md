# JM Metal & Alloys — API Documentation

Base URL (local): `http://localhost:5000/api`

All responses follow this envelope:
```json
{ "success": true, "message": "...", "data": { } }
```
Errors:
```json
{ "success": false, "message": "...", "errors": [ ] }
```

Paginated endpoints return an additional `pagination` object:
```json
{ "page": 1, "limit": 12, "total": 42, "totalPages": 4 }
```

---

## Authentication

Auth uses short-lived **JWT access tokens** (15 min default) plus long-lived **refresh tokens** (7 days, stored in an httpOnly cookie and also returned in the response body for non-browser clients).

Send the access token on protected routes as:
```
Authorization: Bearer <accessToken>
```

### POST /api/auth/login
Public. Rate-limited (10 attempts / 15 min per IP).

**Body**
```json
{ "username": "admin", "password": "ChangeMe123!" }
```
`username` may be either the admin's username or email.

**Response 200**
```json
{
  "success": true,
  "data": {
    "accessToken": "...",
    "refreshToken": "...",
    "admin": { "id": "...", "username": "admin", "email": "...", "role": "super_admin" }
  }
}
```

### POST /api/auth/refresh
Public. Reads refresh token from cookie or `{ "refreshToken": "..." }` body. Returns a new access + refresh token pair (rotation).

### POST /api/auth/logout
Protected. Invalidates the stored refresh token.

### GET /api/auth/me
Protected. Returns the logged-in admin's profile.

---

## Products

### GET /api/products
Public. Query params: `page`, `limit`, `search`, `category` (ObjectId), `featured` (`true`), `sort` (e.g. `-createdAt`, `name`).

### GET /api/products/:slug
Public. Fetch single product by SEO slug.

### GET /api/products/id/:id
Protected. Fetch single product by Mongo ID (used by admin edit forms).

### POST /api/products
Protected (admin/editor). `multipart/form-data` with fields: `name`, `category`, `grade`, `description`, `featured`, `specifications` (JSON string array of `{key, value}`), `metaTitle`, `metaDescription`, and files `image` (1), `gallery` (up to 10), `brochure` (1 PDF).

### PUT /api/products/:id
Protected (admin/editor). Same shape as create; all fields optional.

### DELETE /api/products/:id
Protected (admin). Also removes associated image files from disk.

### GET /api/products/export/csv
Protected (admin). Downloads all products as CSV.

---

## Categories

| Method | Route | Access |
|---|---|---|
| GET | /api/categories | Public |
| GET | /api/categories/:id | Public |
| POST | /api/categories | Admin |
| PUT | /api/categories/:id | Admin |
| DELETE | /api/categories/:id | Admin (blocked if products reference it) |

Body: `{ "name": "...", "description": "..." }`

---

## Industries

| Method | Route | Access |
|---|---|---|
| GET | /api/industries | Public |
| GET | /api/industries/:id | Public |
| POST | /api/industries | Admin — `multipart/form-data`: `name`, `description`, `image` |
| PUT | /api/industries/:id | Admin |
| DELETE | /api/industries/:id | Admin |

---

## Testimonials

| Method | Route | Access |
|---|---|---|
| GET | /api/testimonials | Public (only `approved: true`) / Admin with `?all=true` |
| GET | /api/testimonials/:id | Public |
| POST | /api/testimonials | Admin — `multipart/form-data`: `customerName`, `company`, `designation`, `review`, `rating` (1-5), `image` |
| PUT | /api/testimonials/:id | Admin |
| DELETE | /api/testimonials/:id | Admin |

---

## Contact Enquiries

### POST /api/contact
Public. Rate-limited (5 / 15 min per IP). Honeypot field `website` must be left empty.

**Body**
```json
{
  "fullName": "Anuj Sharma",
  "company": "ABC Engineering",
  "phone": "+91 98765 43210",
  "email": "anuj@example.com",
  "productInterested": "SS Pipes & Tubes",
  "message": "Need a quotation for 500 meters of SS 316 pipe."
}
```
Triggers an admin notification email and a customer confirmation email, and stores the enquiry.

### GET /api/contact
Protected. Query: `page`, `limit`, `status` (`new`/`in_progress`/`resolved`/`closed`), `search`, `sort`.

### GET /api/contact/:id — Protected
### PUT /api/contact/:id — Protected. Body: `{ "status": "resolved" }`
### DELETE /api/contact/:id — Protected (admin)
### GET /api/contact/export/csv — Protected (admin)

---

## Quote Requests

### POST /api/quote
Public. Rate-limited.

**Body**
```json
{
  "customerName": "Anuj Sharma",
  "company": "ABC Engineering",
  "email": "anuj@example.com",
  "phone": "+91 98765 43210",
  "products": [{ "productName": "SS Pipes", "quantity": "500 meters" }],
  "quantity": "500 meters",
  "deliveryLocation": "Navi Mumbai, Maharashtra",
  "remarks": "Need delivery within 2 weeks"
}
```

### GET /api/quote — Protected
### GET /api/quote/:id — Protected
### PUT /api/quote/:id — Protected. Body: `{ "status": "quoted" }`
### DELETE /api/quote/:id — Protected (admin)
### GET /api/quote/export/csv — Protected (admin)

---

## Dashboard

### GET /api/dashboard/stats
Protected. Returns totals for all collections plus the 5 most recent enquiries and quote requests.

---

## Settings

### GET /api/settings
Public. Returns only the `site` portion (used by the storefront for contact info, social links, SEO defaults).

### GET /api/settings/admin
Protected. Returns the full settings document, including `email` config.

### PUT /api/settings/site
Protected (`super_admin`/`admin`). Body: any subset of `siteName`, `tagline`, `phone`, `whatsapp`, `email`, `address`, `businessHours`, `maintenanceMode`, `socialLinks`, `seo`.

### PUT /api/settings/email
Protected (`super_admin`/`admin`). Body: any subset of `adminNotifyEmail`, `sendCustomerConfirmation`, `sendAdminNotification`, `emailSignature`.

---

## Health

### GET /api/health
Public. Returns `{ success: true, message: "OK", uptime, timestamp }`.

---

## Error Codes

| Status | Meaning |
|---|---|
| 400 | Validation error / bad request |
| 401 | Missing/invalid/expired token |
| 403 | Authenticated but insufficient role / CSRF token mismatch |
| 404 | Resource not found |
| 409 | Duplicate key (e.g. category name already exists) |
| 429 | Rate limit exceeded |
| 500 | Internal server error |

## Roles
- `super_admin` — full access, including admin user management
- `admin` — full CRUD on content + enquiries + settings, can delete
- `editor` — can create/update products but cannot delete or manage admins/settings

## Security Notes
- **CSRF**: Bearer-token requests (the normal admin dashboard flow) are not subject to CSRF checks. Any request that authenticates via the httpOnly `refreshToken` cookie must echo the `csrfToken` cookie value back in an `x-csrf-token` header (double-submit pattern). See `src/middleware/csrf.ts`.
- **XSS**: All request bodies/query/params pass through a sanitizer that strips `<script>`/`<iframe>` tags, inline event handlers, and `javascript:` URIs before reaching controllers, in addition to per-field `.escape()` validation on public-facing forms.
- **Mongo injection**: `express-mongo-sanitize` strips any keys starting with `$` or containing `.` from `req.body`, `req.query`, and `req.params`.
