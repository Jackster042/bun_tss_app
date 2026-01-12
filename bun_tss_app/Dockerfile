# Use Bun official image
FROM oven/bun:1 AS base

# Set working directory
WORKDIR /app

# Install dependencies
FROM base AS deps
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Build application
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build the application
RUN bun run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Install curl for healthcheck (if using Debian-based image)
# Note: Bun images are based on Debian, so curl should be available
# If not, uncomment the line below:
# RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

# Copy built application and dependencies
COPY --from=builder /app/.output ./.output
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/public ./public

# Optional: Create non-root user (uncomment if needed)
# The Bun image is based on Debian, so we can use groupadd/useradd if needed:
# RUN groupadd -r -g 1001 appuser && useradd -r -u 1001 -g appuser appuser
# RUN chown -R appuser:appuser /app
# USER appuser

# Expose port
EXPOSE 3000

# Health check (using bun's built-in fetch or wget if available)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD bun --bun -e "fetch('http://localhost:3000').then(r => r.ok ? process.exit(0) : process.exit(1)).catch(() => process.exit(1))" || exit 1

# Start the application using preview mode
CMD ["bun", "run", "preview"]
