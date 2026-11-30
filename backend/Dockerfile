# Small Linux image with Node 22 preinstalled
FROM node:22-alpine

# Every later command runs from /app inside the container
WORKDIR /app

# Copy only the dependency files first, so Docker can cache the install step
COPY package*.json ./
RUN npm ci --omit=dev

# Now copy the rest of the source code
COPY . .

# Don't run the app as root inside the container
USER node

# Documentation only: the app listens on 5000
EXPOSE 5000
CMD ["node", "server.js"]
