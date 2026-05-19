/**
 * Minimal hand-authored OpenAPI doc. Swagger UI is mounted at /docs.
 * Keep in sync with route handlers.
 */
export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "RentEase API",
    version: "1.0.0",
    description: "Furniture & appliance rental platform REST API",
  },
  servers: [{ url: "/api/v1" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/health": { get: { summary: "Health check", responses: { "200": { description: "OK" } } } },
    "/auth/register": {
      post: {
        summary: "Register a new user (USER or VENDOR)",
        security: [],
        responses: { "201": { description: "Registered" } },
      },
    },
    "/auth/login": {
      post: { summary: "Login", security: [], responses: { "200": { description: "Tokens" } } },
    },
    "/auth/refresh": {
      post: { summary: "Refresh token rotation", security: [], responses: { "200": { description: "New tokens" } } },
    },
    "/auth/logout": {
      post: { summary: "Revoke refresh token", security: [], responses: { "200": { description: "OK" } } },
    },
    "/auth/me": { get: { summary: "Current user profile", responses: { "200": { description: "User" } } } },
    "/products": {
      get: { summary: "List products with filters", security: [], responses: { "200": { description: "Products" } } },
      post: { summary: "Create product (VENDOR/ADMIN)", responses: { "201": { description: "Created" } } },
    },
    "/products/{id}": {
      get: { summary: "Get product by id or slug", security: [], responses: { "200": { description: "Product" } } },
      patch: { summary: "Update product (VENDOR/ADMIN)", responses: { "200": { description: "Updated" } } },
      delete: { summary: "Soft-delete product (VENDOR/ADMIN)", responses: { "204": { description: "Deleted" } } },
    },
    "/categories": {
      get: { summary: "List categories", security: [], responses: { "200": { description: "Categories" } } },
      post: { summary: "Create category (ADMIN)", responses: { "201": { description: "Created" } } },
    },
    "/addresses": {
      get: { summary: "List my addresses", responses: { "200": { description: "Addresses" } } },
      post: { summary: "Create address", responses: { "201": { description: "Created" } } },
    },
    "/addresses/{id}": {
      delete: { summary: "Soft-delete address", responses: { "204": { description: "Deleted" } } },
    },
    "/orders": {
      get: { summary: "My orders", responses: { "200": { description: "Orders" } } },
      post: { summary: "Checkout (create order + rentals)", responses: { "201": { description: "Created" } } },
    },
    "/orders/{id}": { get: { summary: "Get order", responses: { "200": { description: "Order" } } } },
    "/orders/{id}/cancel": {
      post: { summary: "Cancel an order", responses: { "200": { description: "Cancelled" } } },
    },
    "/rentals": { get: { summary: "List rentals (scoped by role)", responses: { "200": { description: "Rentals" } } } },
    "/rentals/{id}": { get: { summary: "Rental details", responses: { "200": { description: "Rental" } } } },
    "/maintenance-requests": {
      get: { summary: "List maintenance requests (scoped by role)", responses: { "200": { description: "Requests" } } },
      post: { summary: "Open a maintenance request", responses: { "201": { description: "Created" } } },
    },
    "/maintenance-requests/{id}": {
      patch: { summary: "Update status (VENDOR/ADMIN)", responses: { "200": { description: "Updated" } } },
    },
    "/admin/users": { get: { summary: "List users (ADMIN)", responses: { "200": { description: "Users" } } } },
    "/admin/users/{id}/active": {
      patch: { summary: "Enable/disable user (ADMIN)", responses: { "200": { description: "Updated" } } },
    },
    "/admin/analytics": { get: { summary: "Platform analytics (ADMIN)", responses: { "200": { description: "Stats" } } } },
  },
} as const;
