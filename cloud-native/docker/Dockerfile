# syntax=docker/dockerfile:1.7
# Isolated Cloud-Native Lab (Phase 7A) — Production stays on S3 + CloudFront ($0.00/mo).

# Stage 1: Build static bundle deterministically with Node 22 LTS
FROM node:22.14.0-alpine3.21 AS builder
WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY frontend/ ./
RUN npm run lint && npm run build && npm test

# Stage 2: Minimal unprivileged Nginx runtime (non-root UID 101, port 8080)
FROM nginxinc/nginx-unprivileged:1.27.4-alpine3.21 AS runtime

# Remove default site config and apply hardened read-only-compatible config
COPY --chown=101:101 cloud-native/docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder --chown=101:101 /app/dist /usr/share/nginx/html

USER 101
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
