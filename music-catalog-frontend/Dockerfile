# syntax=docker/dockerfile:1
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY tsconfig*.json ./
COPY vite.config.ts ./
COPY env.d.ts ./
COPY index.html ./
COPY src ./src
ARG VITE_AUTH_API_URL="http://localhost:3001"
ARG VITE_BACKEND_API_URL="http://localhost:3000"
ENV VITE_AUTH_API_URL=${VITE_AUTH_API_URL}
ENV VITE_BACKEND_API_URL=${VITE_BACKEND_API_URL}
RUN npm run build

FROM nginx:1.25-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80

