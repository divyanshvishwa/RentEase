# RentEase Architecture

## High-level

```
       ┌─────────────────────┐   HTTPS    ┌─────────────────────────┐
       │   Next.js Client    │ ─────────► │     Express API         │
       │  (App Router,       │            │  /api/v1 + Swagger      │
       │  Zustand, RQ)       │ ◄───────── │                         │
       └─────────────────────┘  JSON+JWT  └──────────┬──────────────┘
                                                     │
                                            Prisma ORM (TS)
                                                     │
                                                     ▼
                                            ┌─────────────────┐
                                            │  PostgreSQL 16  │
                                            └─────────────────┘
```

## Request lifecycle (typical authenticated call)

```
Client ── axios ──► Express
                     │
                     ├── helmet / cors / compression / morgan
                     ├── express-rate-limit (apiLimiter)
                     ├── authenticate middleware (JWT)
                     ├── authorize(...roles)
                     ├── validate(zodSchema)
                     ├── controller → service → repository → Prisma
                     ├── response.ok({ data, meta })
                     └── errorHandler (AppError + Prisma codes)
```

## Auth & token rotation

1. `POST /auth/login` → `{ accessToken (15m), refreshToken (7d) }`.
   The refresh token is SHA-256 hashed and stored in `RefreshToken`.
2. Client stores both in the persisted Zustand store (`rentease-auth`).
3. Axios interceptor catches `401`, calls `POST /auth/refresh` with the
   current refresh token, replaces the pair, then retries the original
   request — guarded by a single-flight promise to prevent thundering herds.
4. `POST /auth/refresh` revokes the previous refresh row and issues a new
   pair. Reusing a revoked token is rejected.
5. `POST /auth/logout` revokes the supplied refresh token.

## Checkout transaction

A single `prisma.$transaction` block:

1. Validate that the shipping address belongs to the user.
2. For each line:
   * Verify product is `ACTIVE` and not soft-deleted.
   * Verify the rental plan belongs to that product.
   * Verify `stock >= quantity`.
3. Compute subtotal, deposit total, total.
4. Create `Order` + nested `OrderItem` rows.
5. Provision one `Rental` per unit with
   `startDate = deliveryDate`, `endDate = +tenureMonths * 30d`.
6. Decrement product stock atomically.
7. Commit.

If anything fails, the entire transaction rolls back — no partial
orders, no stranded stock.

## Money handling

* All monetary fields use **integer paise** (`Int`).
* Conversion to ₹ happens at the rendering boundary via `formatINR(minor)`.
* Forms multiply by 100 before persisting.

## Soft deletes

`User`, `Product`, `Address` carry a nullable `deletedAt`. Repositories
filter `deletedAt: null` by default. This preserves historical Orders
and Rentals when a user / vendor offboards.

## Frontend state

| Concern              | Tool                   |
| -------------------- | ---------------------- |
| Server cache         | TanStack React Query   |
| Session / auth       | Zustand + persist      |
| Shopping cart        | Zustand + persist      |
| Forms                | react-hook-form + zod  |
| Notifications        | react-hot-toast        |

## Observability

* Winston logger with JSON output in production, colorized text in dev.
* Morgan pipes HTTP access logs into Winston (`info` for 2xx, `warn` for 4xx, `error` for 5xx).
* Healthcheck at `GET /health`.

## Threat model controls

* HTTP headers hardened with **helmet**.
* CORS limited to `CORS_ORIGIN`.
* JWT secrets must be ≥16 chars (env validation).
* Bcrypt cost from env, default 12.
* Rate limiting on global API and stricter on `/auth`.
* Zod schemas validate every mutating endpoint.
* Role-based authorization on protected routes.
* Refresh tokens are stored hashed; rotated; single-use.
* Prisma parameterized queries prevent SQL injection.
