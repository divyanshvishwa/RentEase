# RentEase ER Diagram

Text-based entity-relationship model. Generated from `prisma/schema.prisma`.

```
                +----------------+
                |     User       |
                |----------------|
                | id (PK)        |
                | email (uniq)   |
                | passwordHash   |
                | name           |
                | phone          |
                | role           |  -- USER / VENDOR / ADMIN
                | isActive       |
                | deletedAt      |
                +-------+--------+
                        |
       +----------------+----------------+-------------------+-------------------------+
       |                |                |                   |                         |
       v                v                v                   v                         v
+--------------+ +-------------+ +---------------+ +--------------------+ +---------------------+
|   Address    | |   Product   | |    Order      | |  MaintenanceReq.   | |   RefreshToken      |
|--------------| |  (vendor=   | |---------------| |--------------------| |---------------------|
| id (PK)      | |   User.id)  | | id (PK)       | | id (PK)            | | id (PK)             |
| userId (FK)  | | id (PK)     | | userId (FK)   | | rentalId (FK)      | | userId (FK)         |
| line1..      | | vendorId    | | shipping...   | | userId (FK)        | | tokenHash (uniq)    |
| isDefault    | | categoryId  | | status        | | description        | | expiresAt           |
| deletedAt    | | basePrice   | | subtotal      | | status             | | revokedAt           |
+--------------+ | deposit     | | depositTotal  | | resolution         | +---------------------+
                 | stock       | | total         | +---------+----------+
                 | status      | | deliveryDate  |           |
                 | images[]    | +------+--------+           |
                 | deletedAt   |        |                    |
                 +------+------+        | 1..N               |
                        |               v                    |
                 1..N   |        +-----------+               |
                        v        | OrderItem |               |
                 +-----------+   |-----------|               |
                 |RentalPlan |   | id (PK)   |               |
                 |-----------|   | orderId   |               |
                 | id (PK)   |   | productId |               |
                 | productId |   | planId    |               |
                 | tenureMo. |   | quantity  |               |
                 | price     |   | unitPrice |               |
                 | isActive  |   | deposit   |               |
                 +-----+-----+   +-----------+               |
                       |               |                     |
                       |               v                     |
                       |        +-----------+                |
                       +-----> |  Rental   |<----------------+
                               |-----------|
                               | id (PK)   |
                               | orderId   |
                               | userId    |
                               | productId |
                               | planId    |
                               | startDate |
                               | endDate   |
                               | status    |
                               +-----------+

+--------------+
|  Category    |
|--------------|
| id (PK)      |
| name (uniq)  |
| slug (uniq)  |
| description  |
+------+-------+
       |
       | 1..N  --> Product.categoryId
       v
```

## Key relationships

* `User 1 — N Product` via `vendorId` (only VENDOR/ADMIN may create).
* `User 1 — N Address`, with `isDefault` flag for checkout pre-fill.
* `Product 1 — N RentalPlan` (per-tenure pricing; unique on `(productId, tenureMonths)`).
* `Order 1 — N OrderItem`; each `OrderItem` references a `Product` and a `RentalPlan`.
* `Order 1 — N Rental`; one Rental row is provisioned per unit at checkout.
* `Rental 1 — N MaintenanceRequest`.
* `User 1 — N RefreshToken` (hashed, single-use rotated tokens).

## Indexes

* `User(role)`, `User(deletedAt)`
* `Product(vendorId)`, `Product(categoryId)`, `Product(status)`, `Product(deletedAt)`
* `Order(userId)`, `Order(status)`
* `Rental(userId)`, `Rental(productId)`, `Rental(status)`
* `MaintenanceRequest(rentalId)`, `MaintenanceRequest(status)`
