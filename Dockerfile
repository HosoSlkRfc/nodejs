# ─────────────────────────────────────────────────────────────
# Avance 4: Dockerfile — Contenedor para la API E-commerce
# ─────────────────────────────────────────────────────────────

# Imagen base oficial de Node.js (versión LTS ligera)
FROM node:20-alpine

# Metadatos de la imagen
LABEL maintainer="Estudiante Tecmilenio"
LABEL description="API E-commerce - Backend con Node.js"

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiar archivos de dependencias primero (optimiza caché de Docker)
COPY package*.json ./

# Instalar solo dependencias de producción
RUN npm ci --only=production

# Copiar el resto del código fuente
COPY . .

# Exponer el puerto de la aplicación
EXPOSE 3000

# Variable de entorno para producción
ENV NODE_ENV=production

# Usuario no-root por seguridad (buena práctica)
USER node

# Comando para iniciar la aplicación
CMD ["node", "server.js"]
