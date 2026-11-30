# syntax=docker/dockerfile:1
FROM node:26-alpine AS builder
WORKDIR /app

RUN apk add --no-cache openssl

COPY package.json package-lock.json ./
COPY apps/server/package.json ./apps/server/package.json
COPY apps/web/package.json ./apps/web/package.json

RUN npm ci --workspace=apps/server --include-workspace-root

COPY apps/server/prisma ./apps/server/prisma
RUN npx prisma generate --schema=apps/server/prisma/schema.prisma

COPY apps/server/tsconfig.json ./apps/server/tsconfig.json
COPY apps/server/src ./apps/server/src
RUN npm --workspace=apps/server run build

FROM node:26-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000
ENV DATABASE_URL=file:/app/data/prod.db
ENV UPLOADS_DIR=/app/uploads

RUN apk add --no-cache openssl wget \
  && addgroup -g 1001 -S nodejs \
  && adduser -S nodejs -u 1001 \
  && mkdir -p /app/data /app/uploads \
  && chown -R nodejs:nodejs /app

COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nodejs:nodejs /app/apps/server/package.json ./apps/server/package.json
COPY --from=builder --chown=nodejs:nodejs /app/apps/server/prisma ./apps/server/prisma
COPY --from=builder --chown=nodejs:nodejs /app/apps/server/dist ./apps/server/dist
COPY --chown=nodejs:nodejs apps/server/docker-entrypoint.sh /app/docker-entrypoint.sh

RUN chmod +x /app/docker-entrypoint.sh

USER nodejs
EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:5000/api/health || exit 1

ENTRYPOINT ["/app/docker-entrypoint.sh"]
