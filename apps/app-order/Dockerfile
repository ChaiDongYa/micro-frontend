FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/ ./packages/
COPY apps/app-order/ ./apps/app-order/
RUN corepack enable && corepack prepare pnpm@latest --activate
RUN pnpm install --frozen-lockfile
RUN pnpm --filter './packages/*' build
RUN pnpm --filter app-order build
FROM nginx:alpine
COPY --from=builder /app/apps/app-order/dist /usr/share/nginx/html
COPY apps/app-order/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
