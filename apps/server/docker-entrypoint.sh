#!/bin/sh
set -e

mkdir -p /app/data /app/uploads

echo "Syncing Prisma database schema..."
npx prisma db push --skip-generate --schema=/app/apps/server/prisma/schema.prisma

echo "Starting IT Center Surxondaryo API server..."
exec node /app/apps/server/dist/index.js
