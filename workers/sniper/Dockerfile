# Build from the repo root: docker build -f workers/sniper/Dockerfile .
FROM mcr.microsoft.com/playwright:v1.63.0-noble
WORKDIR /app
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/core packages/core
COPY workers/sniper workers/sniper
RUN npm ci --workspace workers/sniper --include-workspace-root=false --omit=dev
ENV TZ=America/Los_Angeles SNIPER_DRY_RUN=true
USER pwuser
CMD ["npx", "tsx", "workers/sniper/src/index.ts"]
