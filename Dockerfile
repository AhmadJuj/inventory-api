FROM node:24-alpine

ENV NODE_ENV=production
WORKDIR /app

# Copy the package files first so Docker can cache the installed packages.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src

# Run as the built-in non-root user.
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
