# Clients Service

NestJS microservice for managing clients. Part of the microservices PoC demonstrating shared database access via `@poc/domain`.

## Prerequisites

- Node.js 18+
- PostgreSQL
- `@poc/domain` package (linked or installed)

## Setup

### 1. Link Domain Package

```bash
# First, build and link domain package
cd ../domain
npm install
npm run build
npm link

# Then link to this service
cd ../clients-service
npm install
npm link @poc/domain
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=poc_microservices
DB_SYNCHRONIZE=true
DB_LOGGING=false
PORT=3001
```

### 3. Create Database

```sql
CREATE DATABASE poc_microservices;
```

### 4. Run the Service

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## API Endpoints

Base URL: `http://localhost:3001`

### List All Clients

```http
GET /clients
```

**Response:**
```json
[
  {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### Get Client by ID

```http
GET /clients/:id
```

**Response:** Single client object or 404

### Create Client

```http
POST /clients
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Validation:**
- `name`: required, string, max 255 characters
- `email`: required, valid email, max 255 characters, unique

### Update Client

```http
PUT /clients/:id
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com"
}
```

**Validation:**
- `name`: optional, string, max 255 characters
- `email`: optional, valid email, max 255 characters

### Delete Client

```http
DELETE /clients/:id
```

**Response:** 204 No Content

## Scripts

| Command              | Description                          |
|----------------------|--------------------------------------|
| `npm run start`      | Start the application                |
| `npm run start:dev`  | Start with hot-reload                |
| `npm run start:debug`| Start with debug mode                |
| `npm run start:prod` | Start production build               |
| `npm run build`      | Build the application                |

## Project Structure

```
clients-service/
├── src/
│   ├── clients/
│   │   ├── dto/
│   │   │   ├── create-client.dto.ts
│   │   │   └── update-client.dto.ts
│   │   ├── clients.controller.ts
│   │   ├── clients.module.ts
│   │   └── clients.service.ts
│   ├── app.module.ts
│   └── main.ts
├── .env
├── .env.example
├── nest-cli.json
├── package.json
└── tsconfig.json
```

## Dependencies

- `@nestjs/common`, `@nestjs/core` - NestJS framework
- `@nestjs/typeorm`, `typeorm` - Database ORM
- `@nestjs/config` - Configuration management
- `@poc/domain` - Shared entities and enums
- `pg` - PostgreSQL driver
- `class-validator`, `class-transformer` - DTO validation

## GitLab CI/CD Deployment

### Prerequisites

1. **Domain package published** to GitLab Package Registry
2. **GitLab project** created for this service
3. **CI/CD variables** configured (optional, for deployment)

### Setup

#### 1. Update `.npmrc`

Replace placeholders in `.npmrc` with actual values:

```
@poc:registry=https://gitlab.com/api/v4/projects/DOMAIN_PROJECT_ID/packages/npm/
//gitlab.com/api/v4/projects/DOMAIN_PROJECT_ID/packages/npm/:_authToken=${CI_JOB_TOKEN}
```

- `DOMAIN_PROJECT_ID`: The GitLab project ID of the `@poc/domain` package

#### 2. Update `.gitlab-ci.yml`

Set the `DOMAIN_PROJECT_ID` variable:

```yaml
variables:
  DOMAIN_PROJECT_ID: "12345678"  # Your actual domain project ID
```

#### 3. Configure CI/CD Variables (GitLab UI)

For Docker deployment, these are automatically available:
- `CI_REGISTRY_USER`
- `CI_REGISTRY_PASSWORD`
- `CI_REGISTRY`

For SSH deployment (optional), add:
- `SSH_PRIVATE_KEY`: Private key for server access
- `DEPLOY_HOST`: Server hostname
- `DEPLOY_USER`: SSH username

### Pipeline Stages

| Stage   | Description                              |
|---------|------------------------------------------|
| install | Install dependencies from GitLab registry|
| build   | Build the NestJS application             |
| test    | Run tests (optional)                     |
| deploy  | Build & push Docker image                |

### Docker Deployment

The pipeline builds and pushes to GitLab Container Registry:

```bash
# Pull and run the image
docker pull registry.gitlab.com/your-group/clients-service:latest
docker run -p 3001:3001 --env-file .env registry.gitlab.com/your-group/clients-service:latest
```

### Manual Docker Build

```bash
docker build \
  --build-arg NPM_TOKEN=your_token \
  --build-arg DOMAIN_PROJECT_ID=12345678 \
  -t clients-service .
```
