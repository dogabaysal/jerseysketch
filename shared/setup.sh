#!/usr/bin/env bash
set -euo pipefail
docker network inspect web >/dev/null 2>&1 || docker network create web
docker network inspect data >/dev/null 2>&1 || docker network create data

cd /opt/shared
[ -f .env ] || echo "POSTGRES_ADMIN_PASSWORD=$(openssl rand -hex 24)" > .env
chmod 600 .env

cd /opt/formaniciz
[ -f .env ] || echo "POSTGRES_PASSWORD=$(openssl rand -hex 24)" > .env
chmod 600 .env
docker compose build
# removes the old per-site caddy and db containers (their volumes are kept)
docker compose down --remove-orphans

cd /opt/shared
docker compose up -d --wait

PW=$(grep '^POSTGRES_PASSWORD=' /opt/formaniciz/.env | cut -d= -f2-)
sql() { docker compose exec -T postgres psql -U postgres -v ON_ERROR_STOP=1 -tA "$@"; }
[ "$(sql -c "SELECT 1 FROM pg_roles WHERE rolname='formaniciz'")" = 1 ] || echo "CREATE USER formaniciz PASSWORD '$PW';" | sql
[ "$(sql -c "SELECT 1 FROM pg_database WHERE datname='formaniciz'")" = 1 ] || sql -c "CREATE DATABASE formaniciz OWNER formaniciz"
sql -c "REVOKE CONNECT ON DATABASE formaniciz FROM PUBLIC"
docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile

cd /opt/formaniciz
docker compose up -d
docker compose ps
docker compose -f /opt/shared/docker-compose.yml ps
