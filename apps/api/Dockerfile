# Build from the repo root: docker build -f apps/api/Dockerfile .
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/core packages/core
COPY apps/web apps/web
COPY apps/api apps/api
RUN npm ci --workspace apps/web --workspace apps/api --include-workspace-root=false && npm run build -w apps/web

FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/core packages/core
COPY apps/api apps/api
COPY db db
COPY scripts scripts
RUN npm ci --workspace apps/api --include-workspace-root=false --omit=dev
COPY --from=build /app/apps/web/dist apps/web/dist
ENV NODE_ENV=production WEB_DIST=apps/web/dist TZ=America/Los_Angeles
USER node
CMD ["npx", "tsx", "apps/api/src/server.ts"]
