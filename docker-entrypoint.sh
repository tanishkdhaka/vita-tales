#!/bin/sh
set -e

TARGET_DB="${DB_PATH:-/app/data/biography.db}"
TARGET_UPLOADS="${UPLOADS_DIR:-/app/public/uploads}"

# Seed persistent volume on first boot if DB file does not exist yet
if [ ! -f "$TARGET_DB" ] && [ -f /app/seed-data/biography.db ]; then
  echo "[entrypoint] Persistent DB not found at $TARGET_DB — initializing from archive seed..."
  mkdir -p "$(dirname "$TARGET_DB")"
  cp /app/seed-data/biography.db "$TARGET_DB"
fi

mkdir -p "$TARGET_UPLOADS"

exec node server.js
