FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev \
    && test -d node_modules/express \
    && npm ls --depth=0
COPY server.js .
EXPOSE 3001
CMD ["node", "server.js"]
