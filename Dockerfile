# ─────────────────────────────────────────────────────────────
#  Etapa 1: BUILD
#  Usamos Node 20 Alpine para compilar el proyecto React/Vite.
#  Esta imagen pesa ~180MB pero NO forma parte de la imagen final.
# ─────────────────────────────────────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

# Copiamos primero solo los manifiestos de dependencias.
# Docker cachea esta capa: si package.json no cambia entre builds,
# se salta el npm ci y el build es mucho más rápido.
COPY package*.json ./
RUN npm ci --silent

# Ahora copiamos el resto del código fuente y construimos
COPY . .
RUN npm run build
# El resultado queda en /app/dist (configuración estándar de Vite)


# ─────────────────────────────────────────────────────────────
#  Etapa 2: SERVE
#  Imagen final: solo Nginx Alpine (~25MB) + los archivos
#  estáticos compilados. Sin Node.js, sin fuentes, sin npm.
# ─────────────────────────────────────────────────────────────
FROM nginx:alpine

# Copiamos el bundle de producción desde la etapa anterior
COPY --from=build /app/dist /usr/share/nginx/html

# Copiamos nuestra configuración de Nginx (SPA routing + cache headers)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]