# JM Metal & Alloys — Client

Next.js 15 (App Router) storefront and admin dashboard for JM Metal & Alloys.

## Stack
React 19 · Next.js 15 · TypeScript · Tailwind CSS · Framer Motion · React Hook Form · Zod · Axios · Recharts (admin dashboard chart) · lucide-react (icons)

## Setup

```bash
npm install
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at your running server
npm run dev                   # http://localhost:3000
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build (`output: 'standalone'` for Docker) |
| `npm start` | Run the production build |
| `npm run lint` | Next.js ESLint config |
| `npm run typecheck` | `tsc --noEmit` |

## Folder Structure

```
src/
├── app/                     App Router routes
│   ├── (storefront pages)   /, /about, /products, /products/[slug],
│   │                        /industries, /contact, /quote
│   ├── admin/                /admin/login, /admin/dashboard, /admin/products,
│   │                        /admin/categories, /admin/industries,
│   │                        /admin/testimonials, /admin/enquiries,
│   │                        /admin/quotes, /admin/settings
│   ├── robots.ts             dynamic robots.txt
│   └── sitemap.ts            dynamic sitemap.xml (includes every product slug)
├── components/
│   ├── ui/                   Button, Input, Textarea, Select, Badge, Card, Container
│   ├── layout/                Header, Footer, SiteShell (branches public vs admin chrome)
│   ├── sections/               Hero, About, FeaturedProducts, Industries, WhyChooseUs,
│   │                          Testimonials, CTA, ProductCard, ProductsExplorer
│   ├── forms/                  ContactForm, QuoteForm (RHF + Zod, honeypot field)
│   └── admin/                  AdminSidebar, AdminShell, ProtectedRoute, ProductForm,
│                              Category/Industry/TestimonialModal, ConfirmDialog, StatCard
├── context/                   AuthContext, ThemeContext (dark mode), ToastContext
├── hooks/                      useDebounce, useMediaQuery, useClickOutside
├── services/                   apiClient.ts (axios + auto-refresh interceptor) +
│                              one file per resource (productService, authService…)
├── lib/                        constants.ts, validationSchemas.ts (all Zod schemas), utils.ts
└── types/                      shared TS interfaces mirroring the server's Mongoose schemas
```

## Design System

The visual identity is intentionally industrial rather than "generic SaaS": deep navy (`#1B2A3B`) + forged-steel gold (`#C8941A`) on warm steel-mill cream backgrounds, **Space Grotesk** for display type, **Inter** for body copy, and **JetBrains Mono** for grade/spec values (e.g. `SS 316L`, `ASTM A312`) — a nod to how this industry actually reads material certificates. The homepage hero includes a scrolling "spec ticker" of real material standards as the signature visual element. All of this lives in `tailwind.config.js` and `app/globals.css`.

Dark mode is supported throughout (toggle lives in the admin sidebar; storefront respects `prefers-color-scheme` plus the same `.dark` class convention).

## Authentication Flow (Admin)

1. `POST /api/auth/login` → access token stored in `localStorage`, refresh token set as an httpOnly cookie by the server.
2. Every API request attaches `Authorization: Bearer <accessToken>` and, if a `csrfToken` cookie exists, an `x-csrf-token` header (see `services/apiClient.ts`).
3. On a `401`, the interceptor calls `POST /api/auth/refresh` once, retries the original request, and only redirects to `/admin/login` if the refresh itself fails.
4. `AuthContext` exposes `admin`, `isAuthenticated`, `login()`, `logout()`; `ProtectedRoute` wraps every `/admin/*` page (except `/admin/login`) and optionally restricts by role via `allowedRoles`.

## Forms

`ContactForm` and `QuoteForm` both use React Hook Form + a Zod resolver (`lib/validationSchemas.ts`), include a hidden honeypot `website` field (real users never see or fill it; bots often do), and show a success state in place of the form on submit rather than a toast, since these are one-shot conversion forms.

## SEO

Each route exports Next.js `Metadata` (or `generateMetadata` for the dynamic product page). The root layout injects an `Organization` JSON-LD block; the product page injects a `Product` JSON-LD block built from that product's real specifications. `app/robots.ts` and `app/sitemap.ts` are generated dynamically — the sitemap fetches every product slug from the API at build/request time.

See the root [`README.md`](../README.md) and [`DEPLOYMENT.md`](../DEPLOYMENT.md) for the full-stack picture and deployment steps.
