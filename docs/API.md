# RentEase API Reference

Base URL: `http://localhost:4000/api/v1`
Auth: `Authorization: Bearer <accessToken>` unless marked **public**.

All responses follow the envelope:

```json
{ "success": true, "data": <T>, "meta": { "page": 1, "pageSize": 20, "total": 42, "totalPages": 3 } }
```

or, on error:

```json
{ "success": false, "error": { "code": "BAD_REQUEST", "message": "...", "details": {} } }
```

---

## Auth

| Method | Path              | Auth | Description                          |
| ------ | ----------------- | ---- | ------------------------------------ |
| POST   | `/auth/register`  | —    | Register USER or VENDOR              |
| POST   | `/auth/login`     | —    | Login → returns access + refresh     |
| POST   | `/auth/refresh`   | —    | Rotate tokens (revokes the old one)  |
| POST   | `/auth/logout`    | —    | Revoke a refresh token               |
| GET    | `/auth/me`        | ✅    | Current user                         |

`register` body:
```json
{ "email": "a@b.c", "password": "********", "name": "Asha", "phone": "+91...", "role": "USER" }
```

## Products

| Method | Path                 | Roles            |
| ------ | -------------------- | ---------------- |
| GET    | `/products`          | public           |
| GET    | `/products/:id`      | public           |
| POST   | `/products`          | VENDOR, ADMIN    |
| PATCH  | `/products/:id`      | VENDOR (own), ADMIN |
| DELETE | `/products/:id`      | VENDOR (own), ADMIN |

List query params: `page`, `pageSize`, `search`, `categoryId`, `categorySlug`, `vendorId`, `minPrice`, `maxPrice`, `status`, `sort=newest|priceAsc|priceDesc`.

Create body:
```json
{
  "name": "Sofa",
  "description": "...",
  "categoryId": "ckxxx",
  "images": ["https://..."],
  "basePrice": 199900,
  "deposit": 500000,
  "stock": 10,
  "rentalPlans": [
    { "tenureMonths": 3, "price": 599700 },
    { "tenureMonths": 6, "price": 1099400 }
  ]
}
```

All monetary fields are in **paise** (minor units).

## Categories

| Method | Path              | Roles  |
| ------ | ----------------- | ------ |
| GET    | `/categories`     | public |
| POST   | `/categories`     | ADMIN  |

## Addresses

| Method | Path              | Roles |
| ------ | ----------------- | ----- |
| GET    | `/addresses`      | ✅     |
| POST   | `/addresses`      | ✅     |
| DELETE | `/addresses/:id`  | ✅     |

## Orders

| Method | Path                  | Roles |
| ------ | --------------------- | ----- |
| POST   | `/orders`             | ✅     |
| GET    | `/orders`             | ✅     |
| GET    | `/orders/:id`         | ✅ (owner or ADMIN) |
| POST   | `/orders/:id/cancel`  | ✅ (owner or ADMIN) |

Create body:
```json
{
  "shippingAddressId": "ckxxx",
  "deliveryDate": "2026-06-01T00:00:00.000Z",
  "items": [
    { "productId": "ckp...", "rentalPlanId": "ckr...", "quantity": 1 }
  ]
}
```

Checkout is atomic: it validates stock, decrements inventory, creates the order with line items, and provisions one `Rental` row per unit.

## Rentals

| Method | Path             | Visibility |
| ------ | ---------------- | ---------- |
| GET    | `/rentals`       | USER → own, VENDOR → on their products, ADMIN → all |
| GET    | `/rentals/:id`   | Same scoping |

## Maintenance

| Method | Path                          | Roles |
| ------ | ----------------------------- | ----- |
| POST   | `/maintenance-requests`       | ✅ (owner of rental) |
| GET    | `/maintenance-requests`       | Scoped by role |
| PATCH  | `/maintenance-requests/:id`   | VENDOR (own product) or ADMIN |

## Admin

| Method | Path                              | Roles |
| ------ | --------------------------------- | ----- |
| GET    | `/admin/users`                    | ADMIN |
| PATCH  | `/admin/users/:id/active`         | ADMIN |
| GET    | `/admin/analytics`                | ADMIN |

## HTTP status codes

| Code | Meaning                                |
| ---- | -------------------------------------- |
| 200  | Success                                |
| 201  | Created                                |
| 204  | No content (deletes)                   |
| 400  | Validation / business rule failure     |
| 401  | Missing / expired access token         |
| 403  | Authenticated but lacking role         |
| 404  | Not found                              |
| 409  | Conflict (e.g. unique constraint)      |
| 429  | Rate limited                           |
| 500  | Internal server error                  |
