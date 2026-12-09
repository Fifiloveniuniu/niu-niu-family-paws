FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY apps/api ./apps/api
COPY dist/_pages ./apps/api/public-html
COPY packages ./packages
ENV NODE_ENV=production
USER node
CMD ["node", "apps/api/src/server.ts"]
