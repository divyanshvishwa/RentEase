# ─── Build stage ─────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

# Install OpenSSL for Prisma engines
RUN apk add --no-cache openssl

COPY package.json package-lock.json* ./
COPY server/package.json ./server/
COPY prisma ./prisma

RUN npm install -w server --include-workspace-root

COPY server ./server
RUN npx prisma generate --schema=prisma/schema.prisma
RUN npm run build -w server

# ─── Runtime stage ───────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN apk add --no-cache openssl tini

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/server/node_modules ./server/node_modules
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/server/package.json ./server/package.json
COPY --from=builder /app/prisma ./prisma

EXPOSE 4000
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "server/dist/index.js"]
