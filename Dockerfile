# --- Etapa 1: compilar la app React con Vite ---
FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=/api
ARG VITE_WHATSAPP_NUMERO=50370000000
ENV VITE_API_URL=${VITE_API_URL} \
    VITE_WHATSAPP_NUMERO=${VITE_WHATSAPP_NUMERO}

RUN npm run build

# --- Etapa 2: servir con nginx y proxy /api hacia el backend ---
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
