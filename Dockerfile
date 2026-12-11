# ============================================
# Imagen de la API NestJS (multi-etapa)
# ============================================

# ---- Etapa 1: compilar ----
FROM node:24-bookworm-slim AS build
WORKDIR /app

# Herramientas por si bcrypt necesita compilarse (normalmente usa binarios precompilados)
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ \
 && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY tsconfig*.json nest-cli.json ./
COPY src ./src
RUN npm run build \
 && npm prune --omit=dev

# ---- Etapa 2: imagen final (solo lo necesario para ejecutar) ----
FROM node:24-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

EXPOSE 3000
USER node

# La plataforma o Docker Compose consulta este endpoint público
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
  CMD node -e "fetch('http://localhost:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/main.js"]
