# Multi-stage production build for NHCE Literary Club Website
FROM node:24-trixie-slim AS builder

WORKDIR /app

# Copy dependency definitions
COPY package*.json ./

# Install all dependencies (including devDependencies needed for Vite build)
RUN npm install

# Copy source code and database
COPY . .

# URL sub-path the site is served under (from .env via docker-compose.yml).
# Baked in at build time, so changing it needs a rebuild.
ARG BASE_PATH=
ENV BASE_PATH=$BASE_PATH

# Build the client production assets into /dist
RUN npm run build

# -------------------------------------------------------------
# Runner stage: lean, secure production image
# -------------------------------------------------------------
FROM node:24-trixie-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Install production dependencies only
COPY package*.json ./
RUN npm install --omit=dev

# Copy server code, database schema, built frontend, and assets
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/public ./public
COPY --from=builder /app/data ./data

# Ensure upload directory and data directory exist with proper permissions
RUN mkdir -p /app/data /app/public/uploads /app/public/uploads/gallery

# Expose server port
EXPOSE 5000

# Declare persistent volumes for database and user uploads
VOLUME ["/app/data", "/app/public/uploads"]

# Start production server
CMD ["node", "server/index.js"]
