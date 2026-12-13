# ---- Stage 1: build the React app ----
FROM node:22-slim AS ui
WORKDIR /ui
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# ---- Stage 2: Express API that also serves the built React app ----
FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY backend/ ./
COPY --from=ui /ui/dist /app/frontend/dist
USER node
EXPOSE 10000
# Render provides $PORT (default 10000); app.js reads process.env.PORT.
CMD ["node", "app.js"]
