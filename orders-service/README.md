# Orders Service

NestJS microservice for managing orders. Part of the microservices PoC demonstrating shared database access via `@poc/domain`.

## Prerequisites

- Node.js 18+
- PostgreSQL
- `@poc/domain` package (linked or installed)
- Clients must exist before creating orders (foreign key constraint)

## Setup

### 1. Link Domain Package

```bash
# First, build and link domain package
cd ../domain
npm install
npm run build
npm link

# Then link to this service
cd ../orders-service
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
PORT=3002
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

Base URL: `http://localhost:3002`

### List All Orders

```http
GET /orders
```

**Query Parameters:**
- `clientId` (optional): Filter orders by client ID

**Response:**
```json
[
  {
    "id": "uuid",
    "clientId": "client-uuid",
    "totalAmount": "99.99",
    "status": "PENDING",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "client": {
      "id": "client-uuid",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
]
```

### Get Orders by Client

```http
GET /orders?clientId=client-uuid
```

### Get Order by ID

```http
GET /orders/:id
```

**Response:** Single order object with client relation or 404

### Create Order

```http
POST /orders
Content-Type: application/json

{
  "clientId": "client-uuid",
  "totalAmount": 99.99,
  "status": "PENDING"
}
```

**Validation:**
- `clientId`: required, valid UUID (must exist in clients table)
- `totalAmount`: required, positive number
- `status`: optional, one of: `PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`

### Update Order

```http
PUT /orders/:id
Content-Type: application/json

{
  "totalAmount": 149.99,
  "status": "CONFIRMED"
}
```

**Validation:**
- `totalAmount`: optional, positive number
- `status`: optional, valid OrderStatus enum value

### Delete Order

```http
DELETE /orders/:id
```

**Response:** 204 No Content

## Order Statuses

| Status      | Description                |
|-------------|----------------------------|
| `PENDING`   | Order is pending           |
| `CONFIRMED` | Order is confirmed         |
| `SHIPPED`   | Order has been shipped     |
| `DELIVERED` | Order has been delivered   |
| `CANCELLED` | Order has been cancelled   |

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
orders-service/
├── src/
│   ├── orders/
│   │   ├── dto/
│   │   │   ├── create-order.dto.ts
│   │   │   └── update-order.dto.ts
│   │   ├── orders.controller.ts
│   │   ├── orders.module.ts
│   │   └── orders.service.ts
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

## Usage Example

```bash
# 1. Create a client (via clients-service on port 3001)
curl -X POST http://localhost:3001/clients \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'

# Response: {"id": "abc-123", ...}

# 2. Create an order for that client
curl -X POST http://localhost:3002/orders \
  -H "Content-Type: application/json" \
  -d '{"clientId": "abc-123", "totalAmount": 99.99}'

# 3. Update order status
curl -X PUT http://localhost:3002/orders/order-id \
  -H "Content-Type: application/json" \
  -d '{"status": "CONFIRMED"}'
```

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
docker pull registry.gitlab.com/your-group/orders-service:latest
docker run -p 3002:3002 --env-file .env registry.gitlab.com/your-group/orders-service:latest
```

### Manual Docker Build

```bash
docker build \
  --build-arg NPM_TOKEN=your_token \
  --build-arg DOMAIN_PROJECT_ID=12345678 \
  -t orders-service .
```
