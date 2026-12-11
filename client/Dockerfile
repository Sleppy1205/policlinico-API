# ---- Compilación del cliente (Vite) ----
FROM node:24-bookworm-slim AS build
WORKDIR /app

# URL de la API que se "hornea" en el bundle (se define al construir la imagen)
ARG VITE_API_URL=http://localhost:3000/api
ENV VITE_API_URL=$VITE_API_URL

COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Servidor estático (nginx) ----
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
