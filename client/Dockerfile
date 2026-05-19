# ─── Build ─────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
COPY client/package.json ./client/

RUN npm install -w client --include-workspace-root

COPY client ./client
WORKDIR /app/client
RUN npm run build

# ─── Runtime ───────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN apk add --no-cache tini

COPY --from=builder /app/client/.next ./client/.next
COPY --from=builder /app/client/public ./client/public
COPY --from=builder /app/client/package.json ./client/package.json
COPY --from=builder /app/client/node_modules ./client/node_modules
COPY --from=builder /app/client/next.config.js ./client/next.config.js

EXPOSE 3000
WORKDIR /app/client
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["npx", "next", "start", "-p", "3000"]
