# ---- Backend (Node.js + Express) ----
FROM node:20-alpine

WORKDIR /app

# Install dependencies first for better layer caching.
COPY package*.json ./
RUN npm install --omit=dev

# Copy source.
COPY . .

# Runtime uploads directory (used when Cloudinary is not configured).
RUN mkdir -p src/uploads

ENV NODE_ENV=production
EXPOSE 5000

CMD ["node", "src/server.js"]
