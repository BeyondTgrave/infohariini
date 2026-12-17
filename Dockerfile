# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# InfoHariIni — image produksi Next.js (standalone output)
# Port container: 3000. Di docker-compose.yml dipetakan ke host 3001.
# ---------------------------------------------------------------------------

FROM node:24-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apk add --no-cache libc6-compat
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN apk add --no-cache libc6-compat \
  && addgroup -S nodejs -g 1001 \
  && adduser -S nextjs -u 1001 -G nodejs \
  && mkdir -p /app/data \
  && chown -R nextjs:nodejs /app/data

# Salin hasil build standalone + aset statis + public.
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
# Volume untuk SQLite lokal (arsip berita, cache, snapshot lalu lintas).
VOLUME ["/app/data"]

# Healthcheck ringan memakai fetch bawaan Node (tanpa curl/wget).
HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
