# 一个容器同时给静态页面与 mock 接口：页面 /，接口 /api/*
FROM node:20-alpine
ENV NODE_ENV=production
RUN npm config set registry https://registry.npmmirror.com \
    && npm install -g pnpm@10.34.5
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod=false
COPY . .
RUN pnpm build
ENV PORT=3000
EXPOSE 3000
CMD ["node", "server/prod-server.mjs"]
