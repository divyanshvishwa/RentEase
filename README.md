# RentEase – Furniture & Appliance Rental Platform

Production-grade monorepo for a rental marketplace where customers rent furniture and home appliances from vendors on flexible tenures.

## Stack

| Layer        | Tech                                                                 |
| ------------ | -------------------------------------------------------------------- |
| Frontend     | Next.js 14 (App Router), TypeScript, Tailwind, Zustand, React Query  |
| Backend      | Node.js, Express, TypeScript, Zod, JWT, Winston                      |
| Database     | PostgreSQL via Prisma ORM                                            |
| Auth         | JWT access + refresh token rotation, bcrypt, role-based middleware   |
| Quality      | Helmet, CORS, rate limit, validation, error envelope                 |
| Tests        | Jest + Supertest (server)                                            |
| Docs         | Swagger UI (`/docs`), `docs/API.md`, ER diagram                      |
| DevOps       | Docker, docker-compose, env config                                   |

## Repository layout

```
rentease/
├── client/        # Next.js app
│   ├── app/             # App-Router routes
│   ├── components/      # Reusable UI
│   ├── features/        # Domain modules (placeholder; extend per feature)
│   ├── hooks/           # Custom hooks (React Query)
│   ├── store/           # Zustand stores
│   ├── services/        # API client + per-resource services
│   ├── lib/             # Helpers
│   └── types/           # Shared TS types
├── server/        # Express API
│   ├── src/
│   │   ├── config/      # env, prisma, openapi
│   │   ├── controllers/ # Thin HTTP layer
│   │   ├── services/    # Business logic
│   │   ├── repositories/# Prisma DB layer
│   │   ├── middlewares/ # auth, error, rate-limit, validate
│   │   ├── routes/      # Route registration
│   │   ├── utils/       # logger, jwt, errors, response, pagination
│   │   ├── validators/  # Zod schemas
│   │   └── types/       # Server TS types
│   └── tests/
├── prisma/        # Schema + seed
├── docs/          # API, architecture, ER diagram
└── docker-compose.yml
```

## Getting started

### 1. Prerequisites

* Node.js 20+
* PostgreSQL 14+ (or use the `db` service from `docker-compose.yml`)

### 2. Install

```powershell
copy .env.example .env
npm install
```

### 3. Database

```powershell
# Start postgres only
docker compose up -d db

# Generate Prisma client + apply schema
npm run prisma:generate
npm run prisma:migrate

# Seed with demo accounts and products
npm run prisma:seed
```

Demo accounts (all use password `Password@123`):

| Role   | Email                  |
| ------ | ---------------------- |
| Admin  | admin@rentease.dev     |
| Vendor | vendor@rentease.dev    |
| User   | user@rentease.dev      |

### 4. Run in development

```powershell
npm run dev
```

* API → http://localhost:4000/api/v1
* Swagger → http://localhost:4000/docs
* Web → http://localhost:3000

### 5. Run via Docker

```powershell
docker compose up --build
```

## Scripts

| Command                | Description                                  |
| ---------------------- | -------------------------------------------- |
| `npm run dev`          | Run client & server in watch mode            |
| `npm run build`        | Build both apps                              |
| `npm run start`        | Run both built apps                          |
| `npm run test`         | Run server tests                             |
| `npm run prisma:*`     | Prisma helpers (`generate`, `migrate`, etc.) |

## Production checklist

* [x] Strict env validation with Zod
* [x] Helmet, CORS, compression, rate limiting
* [x] JWT access + refresh rotation, hashed refresh tokens
* [x] Role-based authorization middleware
* [x] Centralized error handler + Prisma error mapping
* [x] Pagination, filtering, sorting on list endpoints
* [x] Atomic checkout in a single transaction with stock decrement
* [x] Soft-deletes on users / products / addresses
* [x] Swagger UI for API exploration
* [x] Dockerfile (multi-stage) for client and server
* [ ] Real payment gateway (stubbed: payment is implicit on checkout)
* [ ] CI workflows (lint, test, type-check)
* [ ] Sentry / OpenTelemetry instrumentation

## License

MIT
