# Production image for the Stream Holding website and admin portal.
#
# The build pre-renders the pages from the database and applies migrations first,
# so it needs the production database. Pass the secrets with BuildKit, not build args:
#
#   docker build \
#     --secret id=database_url,env=DATABASE_URL \
#     --secret id=payload_secret,env=PAYLOAD_SECRET \
#     --build-arg NEXT_PUBLIC_SERVER_URL=https://streamdgroup.com \
#     -t stream-holding .
#
# Run it with the same environment variables as any production host (see .env.example).

FROM node:22-alpine AS base

FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_SERVER_URL
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL
ENV NEXT_OUTPUT=standalone
ENV NEXT_TELEMETRY_DISABLED=1
RUN --mount=type=secret,id=database_url --mount=type=secret,id=payload_secret \
  DATABASE_URL="$(cat /run/secrets/database_url)" \
  PAYLOAD_SECRET="$(cat /run/secrets/payload_secret)" \
  npm run build:prod

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
RUN mkdir .next media && chown nextjs:nodejs .next media
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT=3000
CMD ["sh", "-c", "HOSTNAME=0.0.0.0 node server.js"]
