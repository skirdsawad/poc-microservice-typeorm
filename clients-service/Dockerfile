# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Create .npmrc for GitLab registry (ARG will be passed during build)
ARG NPM_TOKEN
ARG GITLAB_DOMAIN=gitlab.com
ARG DOMAIN_PROJECT_ID

RUN echo "@poc:registry=https://${GITLAB_DOMAIN}/api/v4/projects/${DOMAIN_PROJECT_ID}/packages/npm/" > .npmrc && \
    echo "//${GITLAB_DOMAIN}/api/v4/projects/${DOMAIN_PROJECT_ID}/packages/npm/:_authToken=${NPM_TOKEN}" >> .npmrc

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build
RUN npm run build

# Remove .npmrc after build
RUN rm -f .npmrc

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Copy package files
COPY package*.json ./

# Create .npmrc for production install
ARG NPM_TOKEN
ARG GITLAB_DOMAIN=gitlab.com
ARG DOMAIN_PROJECT_ID

RUN echo "@poc:registry=https://${GITLAB_DOMAIN}/api/v4/projects/${DOMAIN_PROJECT_ID}/packages/npm/" > .npmrc && \
    echo "//${GITLAB_DOMAIN}/api/v4/projects/${DOMAIN_PROJECT_ID}/packages/npm/:_authToken=${NPM_TOKEN}" >> .npmrc

# Install production dependencies only
RUN npm ci --only=production

# Remove .npmrc after install
RUN rm -f .npmrc

# Copy built files from builder
COPY --from=builder /app/dist ./dist

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3001

EXPOSE 3001

CMD ["node", "dist/main.js"]
