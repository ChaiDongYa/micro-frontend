FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/ ./packages/
COPY apps/app-dashboard/ ./apps/app-dashboard/
RUN corepack enable && corepack prepare pnpm@latest --activate
RUN pnpm install --frozen-lockfile
RUN pnpm --filter './packages/*' build
RUN pnpm --filter app-dashboard build
FROM nginx:alpine
COPY --from=builder /app/apps/app-dashboard/dist /usr/share/nginx/html
COPY apps/app-dashboard/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
