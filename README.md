# JM Metal & Alloys — Full-Stack Web Platform

A production-ready storefront and admin dashboard for **JM Metal & Alloys**, a stainless steel & alloy products supplier — pipes, tubes, fittings, flanges, sheets, plates and fasteners.

Built as two independent apps in a single repo:

```
/client   → Next.js 15 (App Router) storefront + admin dashboard
/server   → Express.js REST API (TypeScript, MongoDB/Mongoose)
```

---

## Tech Stack

| Layer | Stack |
|---|---|
| Frontend | React 19, Next.js 15 (App Router), TypeScript, Tailwind CSS, Framer Motion, React Hook Form, Zod |
| Backend | Node.js, Express.js, TypeScript, JWT auth, bcrypt, Multer, Nodemailer |
| Database | MongoDB + Mongoose |
| Admin | React, protected routes, JWT login, dark mode, CSV export |
| Security | Helmet, rate limiting, CORS, Mongo sanitization, XSS sanitization, CSRF (double-submit cookie) |
| Deployment | Docker, Docker Compose, Nginx, GitHub Actions |

---

## Project Structure

```
jm-metal-alloys/
├── client/                      # Next.js 15 frontend + admin dashboard
│   ├── src/
│   │   ├── app/                 # App Router pages (storefront + /admin/*)
│   │   ├── components/
│   │   │   ├── ui/              # Button, Input, Select, Card, Badge…
│   │   │   ├── layout/          # Header, Footer, SiteShell
│   │   │   ├── sections/        # Hero, About, Industries, ProductCard…
│   │   │   ├── forms/           # ContactForm, QuoteForm
│   │   │   └── admin/           # AdminSidebar, ProductForm, modals…
│   │   ├── context/             # AuthContext, ThemeContext, ToastContext
│   │   ├── hooks/                # useDebounce, useMediaQuery, useClickOutside
│   │   ├── services/             # axios API clients (one file per resource)
│   │   ├── lib/                  # constants, zod schemas, cn() util
│   │   └── types/                # shared TypeScript types
│   ├── Dockerfile
│   └── .env.example
│
├── server/                      # Express REST API
│   ├── src/
│   │   ├── config/               # env.ts, db.ts
│   │   ├── models/                # Mongoose schemas
│   │   ├── controllers/           # route handlers
│   │   ├── routes/                # Express routers
│   │   ├── middleware/            # auth, csrf, xss, rateLimiter, upload, validate…
│   │   ├── utils/                 # jwt, mailer, ApiError, ApiResponse, validators/
│   │   └── scripts/seed.ts        # database seed script
│   ├── docs/                      # API_DOCUMENTATION.md + Postman collection
│   ├── uploads/                   # product/industry/testimonial images, brochures
│   ├── Dockerfile
│   └── .env.example
│
├── nginx/nginx.conf             # reverse proxy config
├── mongo-init/init-mongo.js     # Mongo container bootstrap (db user + indexes)
├── docker-compose.yml
├── .env.example                 # root compose variables
├── .github/workflows/ci.yml     # lint + typecheck + build, every PR
├── .github/workflows/cd.yml     # build/push images on version tags
└── DEPLOYMENT.md
```

---

## Quick Start (Local Development, no Docker)

### Prerequisites
- Node.js 20+
- MongoDB running locally (or a connection string to Atlas/anywhere else)

### 1. Server

```bash
cd server
cp .env.example .env       # then edit values — especially JWT secrets and SMTP
npm install
npm run seed                # creates the first admin user + sample content
npm run dev                 # http://localhost:5000
```

The seed script prints the admin login it created — use those credentials to log into `/admin/login` on the client.

### 2. Client

```bash
cd client
cp .env.example .env.local  # NEXT_PUBLIC_API_URL should point at the server above
npm install
npm run dev                  # http://localhost:3000
```

Visit:
- **Storefront** → http://localhost:3000
- **Admin dashboard** → http://localhost:3000/admin/login

---

## Quick Start (Docker Compose)

```bash
cp .env.example .env   # edit JWT secrets, SMTP credentials, etc.
docker compose up --build
```

This brings up MongoDB, the API, the Next.js app, and an Nginx reverse proxy on port 80. See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for the full guide, including production TLS setup.

After the stack is up, seed the database once:
```bash
docker compose exec server npm run seed
```

---

## Key Features

- **Storefront**: hero, about, product catalog (search/filter/sort/pagination), product detail pages with gallery + spec sheet + PDF brochure + inquiry CTA, industries, testimonials, contact form, multi-line quote request form.
- **Admin dashboard**: JWT login with refresh-token rotation, role-based access (`super_admin` / `admin` / `editor`), dashboard stats with a chart, full CRUD for products/categories/industries/testimonials, enquiry & quote management with status workflow, CSV export, website/email settings, dark mode.
- **SEO**: per-product dynamic metadata, Open Graph + Twitter Card tags, JSON-LD (`Organization` + `Product`), dynamically generated `robots.txt` and `sitemap.xml`, canonical URLs.
- **Performance**: ISR (`revalidate`) on public data fetches, code-splitting via the App Router, `next/image`-ready remote patterns, gzip compression, lazy-loaded images.
- **Security**: Helmet, CORS allow-list, global + endpoint-specific rate limiting, Mongo sanitization, blanket XSS sanitization + per-field escaping, CSRF double-submit cookie protection on the refresh-token flow, honeypot spam field on public forms.

---

## Documentation

- API reference: [`server/docs/API_DOCUMENTATION.md`](./server/docs/API_DOCUMENTATION.md)
- Postman collection: [`server/docs/JM_Metal_Alloys_API.postman_collection.json`](./server/docs/JM_Metal_Alloys_API.postman_collection.json)
- Deployment guide: [`DEPLOYMENT.md`](./DEPLOYMENT.md)
- Server-specific README: [`server/README.md`](./server/README.md)
- Client-specific README: [`client/README.md`](./client/README.md)

---

## License

Proprietary — built for JM Metal & Alloys. All rights reserved.
