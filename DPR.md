# RentEase — Detailed Project Report (DPR)

**Live App:** https://rent-ease-client-taupe.vercel.app
**API:** https://rentease-api-d3nq.onrender.com
**API Docs (Swagger):** https://rentease-api-d3nq.onrender.com/docs
**Repository:** https://github.com/divyanshvishwa/RentEase

---

## 1. Project Overview

**RentEase** is a full-stack online rental marketplace where vendors list products
for short-term rent and customers browse, book, and pay for them by date range.
The platform supports three roles — **Admin**, **Vendor**, and **Customer** —
each with a dedicated dashboard and permissions.

### Problem Statement
Renting equipment, electronics, furniture or apparel today is fragmented across
informal WhatsApp groups, classifieds and offline shops. There is no unified
platform that handles inventory, date-based pricing, deposits, role-based access,
secure authentication, and an admin moderation layer.

### Solution
RentEase provides a single web platform with:
- Public catalog with category, price and search filters
- Date-range based booking with automatic price calculation
- JWT-secured authentication with refresh-token rotation
- Vendor dashboard to list and manage products
- Admin dashboard to moderate users, listings and bookings
- Production deployment on a free-tier cloud stack

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Zustand · React Query · React Hook Form · Zod |
| Backend | Node.js · Express 4 · TypeScript · Zod (validation) · Helmet · CORS · Rate-limit · Morgan · Winston |
| Database | PostgreSQL (Neon serverless, Singapore region) |
| ORM | Prisma 5 |
| Auth | JWT (access + refresh) · bcrypt |
| API Docs | OpenAPI 3 + Swagger UI |
| Deployment | Vercel (frontend) · Render (backend) · Neon (DB) |
| Source Control | Git + GitHub (auto-deploy on push to `main`) |

---

## 3. Architecture

```
┌───────────────────────┐        HTTPS         ┌───────────────────────┐
│   Vercel (Frontend)   │ ───────────────────▶ │   Render (Backend)    │
│   Next.js 14 SSR/CSR  │                      │   Express + Prisma    │
└───────────────────────┘                      └──────────┬────────────┘
                                                          │ SQL/SSL
                                                          ▼
                                               ┌──────────────────────┐
                                               │   Neon Postgres      │
                                               │   (ap-southeast-1)   │
                                               └──────────────────────┘
```

- **Stateless API** — every request is authenticated via JWT access token in
  the `Authorization` header. Refresh tokens are rotated on each refresh.
- **Single-flight refresh** — the client de-duplicates simultaneous 401-driven
  refresh calls so only one refresh hits the server.
- **Auto-deploy pipeline** — `git push main` triggers Render to rebuild the API
  and Vercel to rebuild the frontend independently.

---

## 4. Folder Structure (monorepo, npm workspaces)

```
rentease/
├── client/                  # Next.js 14 frontend
│   ├── app/                 # App-router pages
│   ├── components/          # Reusable UI
│   ├── hooks/               # React Query hooks
│   ├── services/            # Axios client + API services
│   ├── store/               # Zustand stores
│   └── types/
├── server/                  # Express + Prisma backend
│   ├── src/
│   │   ├── config/          # env, prisma, openapi
│   │   ├── middlewares/     # auth, error, rateLimit, validate
│   │   ├── modules/         # auth, users, products, categories, bookings
│   │   ├── routes/
│   │   └── utils/
│   └── tests/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── render.yaml              # Render blueprint
├── client/vercel.json
└── package.json             # workspaces: client, server
```

---

## 5. Database Schema (Prisma)

Key models:

- **User** — `id, name, email (unique), passwordHash, role (ADMIN | VENDOR | CUSTOMER), createdAt`
- **Category** — `id, name, slug (unique)`
- **Product** — `id, title, slug, description, pricePerDay, depositAmount, images[], categoryId, vendorId, isActive, createdAt`
- **Booking** — `id, productId, customerId, startDate, endDate, totalDays, totalAmount, status (PENDING | CONFIRMED | CANCELLED | COMPLETED), createdAt`
- **RefreshToken** — `id, token (hashed), userId, expiresAt, revoked`

Relations: `Product → Category`, `Product → User(vendor)`, `Booking → Product`, `Booking → User(customer)`, `RefreshToken → User`.

---

## 6. Core Features Implemented

### Authentication
- Register / login with bcrypt-hashed passwords (12 rounds)
- JWT access tokens (15 min) + refresh tokens (7 days)
- Refresh-token rotation + server-side revocation on logout
- Role-based route protection middleware

### Catalog
- Public listing endpoint with filters (`categorySlug`, `search`, `sort`, pagination)
- Slug-based product detail page
- Image gallery, vendor info, dynamic pricing

### Bookings
- Date-range picker with automatic day count + total calculation
- Overlap-prevention check against existing CONFIRMED bookings
- Customer dashboard to view bookings and status
- Vendor dashboard to approve/reject/complete bookings

### Admin
- Manage users (promote/demote, deactivate)
- Manage categories
- Moderate listings (deactivate inappropriate items)
- View platform-wide bookings

### Cross-cutting
- Centralised error handler returning `{ success, error: { code, message } }`
- Zod-based request validation (body, query, params)
- Rate-limiting (300 req / 15 min per IP)
- Helmet security headers + CORS allow-list
- Winston structured JSON logging
- Swagger UI at `/docs`
- Health endpoint at `/health` for uptime monitors

---

## 7. API Endpoints (selected)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | public | Create account |
| POST | `/api/v1/auth/login` | public | Login, returns access+refresh |
| POST | `/api/v1/auth/refresh` | public | Rotate tokens |
| POST | `/api/v1/auth/logout` | bearer | Revoke refresh token |
| GET | `/api/v1/products` | public | List with filters |
| GET | `/api/v1/products/:slug` | public | Detail |
| POST | `/api/v1/products` | vendor | Create listing |
| PATCH | `/api/v1/products/:id` | vendor/admin | Update |
| GET | `/api/v1/categories` | public | List categories |
| POST | `/api/v1/bookings` | customer | Create booking |
| GET | `/api/v1/bookings/me` | bearer | My bookings |
| PATCH | `/api/v1/bookings/:id/status` | vendor/admin | Update status |
| GET | `/api/v1/admin/users` | admin | List users |

Full interactive docs: https://rentease-api-d3nq.onrender.com/docs

---

## 8. Demo Accounts (password: `Password@123`)

| Role | Email |
|---|---|
| Admin | `admin@rentease.dev` |
| Vendor | `vendor@rentease.dev` |
| Customer | `user@rentease.dev` |

---

## 9. Local Setup

```bash
# 1. Clone & install
git clone https://github.com/divyanshvishwa/RentEase.git
cd rentease
npm install

# 2. Create .env at repo root with:
#   DATABASE_URL=postgresql://...
#   JWT_ACCESS_SECRET=<32+ chars>
#   JWT_REFRESH_SECRET=<32+ chars>
#   CORS_ORIGIN=http://localhost:3000
#   API_PREFIX=/api/v1
#   PORT=4000

# 3. Migrate + seed
npm run prisma:migrate
npm run prisma:seed

# 4. Run dev (concurrent client + server)
npm run dev
# client: http://localhost:3000
# api:    http://localhost:4000
```

---

## 10. Deployment Pipeline

### Backend → Render
- `render.yaml` blueprint provisions a free Singapore-region web service.
- Build: `npm install --include=dev && npm run prisma:generate && npm run build -w server`
- Start: `npm run prisma:deploy && npm run start -w server`
- Health check: `/health`
- Secrets (`DATABASE_URL`, `JWT_*`, `CORS_ORIGIN`) set via Render dashboard.

### Frontend → Vercel
- Imported from GitHub with **Root Directory = `client`**.
- Env var: `NEXT_PUBLIC_API_URL=https://rentease-api-d3nq.onrender.com/api/v1`
- Auto-deploys on every push to `main`.

### Database → Neon
- Serverless Postgres, region `ap-southeast-1` (matches Render region for latency).
- Migrations applied automatically on every Render deploy.

---

## 11. Security Practices

- **Password hashing**: bcrypt with 12 salt rounds
- **JWT**: short-lived access (15 min), rotating refresh (7 days, hashed at rest)
- **Helmet**: secure HTTP headers (CSP, X-Frame-Options, etc.)
- **CORS allow-list**: only the Vercel origin is permitted
- **Rate limiting**: 300 req / 15 min per IP on all API routes
- **Input validation**: every request validated by Zod schema before reaching handlers
- **Prisma**: parameterised queries → SQL-injection safe
- **Env validation**: server refuses to boot if required env vars are missing/short
- **No secrets in repo**: `.env` git-ignored; production secrets injected by Render

---

## 12. Challenges & Solutions

| Challenge | Solution |
|---|---|
| TypeScript build failed on Render (missing `@types/node`) | Set `NPM_CONFIG_PRODUCTION=false` and `npm install --include=dev` in build command |
| Next 14 SSG bailout on `useSearchParams` | Split client pages and wrapped them in `<Suspense>` server components with `export const dynamic = "force-dynamic"` |
| Tests included in production `tsc` build (rootDir errors) | Created a separate `tsconfig.test.json` and removed `tests/**/*` from prod include |
| Token expiry causing UX glitches | Implemented single-flight refresh in the Axios interceptor |
| Booking date overlaps | Server-side overlap check inside a Prisma transaction before insert |

---

## 13. Future Enhancements

- Stripe / Razorpay payment integration (deposit + rent)
- Image uploads via S3 / Cloudinary signed URLs
- Email notifications (SendGrid) on booking status changes
- Reviews & ratings per product
- Search with Postgres full-text or Meilisearch
- Push to mobile via PWA / React Native
- E2E tests with Playwright in GitHub Actions CI

---

## 14. Conclusion

RentEase demonstrates a complete production-grade full-stack TypeScript application:
type-safe end-to-end, properly secured, fully deployed on a free-tier cloud stack,
and automatically updated on every commit. The codebase is organised as a clean
monorepo with clear separation of concerns and is ready to be extended with
payments, notifications and advanced search.
