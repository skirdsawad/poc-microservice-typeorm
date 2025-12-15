# @poc/domain

Shared domain package containing TypeORM entities and enums for the microservices PoC.

## Installation

### For Local Development (npm link)

```bash
# In domain folder
npm install
npm run build
npm link

# In service folders (clients-service or orders-service)
npm link @poc/domain
```

### For Production (GitLab Package Registry)

#### 1. Create GitLab Repository

Create a new GitLab project for the domain package.

#### 2. Configure Package Registry

Update `package.json` with your GitLab project details:

```json
{
  "publishConfig": {
    "@poc:registry": "https://gitlab.com/api/v4/projects/YOUR_PROJECT_ID/packages/npm/"
  },
  "repository": {
    "type": "git",
    "url": "https://gitlab.com/your-group/domain.git"
  }
}
```

#### 3. Publish Package

**Option A: Via GitLab CI/CD (Recommended)**

Push a git tag to trigger automatic publishing:

```bash
git tag v1.0.0
git push origin v1.0.0
```

Or manually trigger from the GitLab UI on the main branch.

**Option B: Manual Publishing**

```bash
# Create .npmrc with your token
echo "@poc:registry=https://gitlab.com/api/v4/projects/YOUR_PROJECT_ID/packages/npm/" > .npmrc
echo "//gitlab.com/api/v4/projects/YOUR_PROJECT_ID/packages/npm/:_authToken=YOUR_PERSONAL_ACCESS_TOKEN" >> .npmrc

# Publish
npm publish
```

#### 4. Install in Services

In consumer services, configure `.npmrc`:

```
@poc:registry=https://gitlab.com/api/v4/projects/DOMAIN_PROJECT_ID/packages/npm/
//gitlab.com/api/v4/projects/DOMAIN_PROJECT_ID/packages/npm/:_authToken=${CI_JOB_TOKEN}
```

Then install normally:

```bash
npm install @poc/domain
```

## Entities

### Client

| Column     | Type         | Description              |
|------------|--------------|--------------------------|
| id         | UUID         | Primary key              |
| name       | VARCHAR(255) | Client name              |
| email      | VARCHAR(255) | Unique email address     |
| createdAt  | TIMESTAMP    | Record creation time     |
| updatedAt  | TIMESTAMP    | Record last update time  |

### Order

| Column      | Type           | Description                        |
|-------------|----------------|------------------------------------|
| id          | UUID           | Primary key                        |
| clientId    | UUID           | Foreign key to Client              |
| totalAmount | DECIMAL(10,2)  | Order total amount                 |
| status      | VARCHAR(20)    | Order status (see OrderStatus)     |
| createdAt   | TIMESTAMP      | Record creation time               |
| updatedAt   | TIMESTAMP      | Record last update time            |

## Enums

### OrderStatus

- `PENDING` - Order is pending
- `CONFIRMED` - Order is confirmed
- `SHIPPED` - Order has been shipped
- `DELIVERED` - Order has been delivered
- `CANCELLED` - Order has been cancelled

## Usage

```typescript
import { Client, Order, OrderStatus } from '@poc/domain';

// Use entities with TypeORM
@Module({
  imports: [
    TypeOrmModule.forRoot({
      // ... config
      entities: [Client, Order],
    }),
  ],
})
export class AppModule {}

// Use enum for status validation
if (order.status === OrderStatus.PENDING) {
  // ...
}
```

## Scripts

| Command         | Description                    |
|-----------------|--------------------------------|
| `npm run build` | Compile TypeScript to dist/    |

## Project Structure

```
domain/
├── src/
│   ├── entities/
│   │   ├── client.entity.ts
│   │   ├── order.entity.ts
│   │   └── index.ts
│   ├── enums/
│   │   └── order-status.enum.ts
│   └── index.ts
├── dist/                  # Compiled output
├── package.json
├── tsconfig.json
└── tsconfig.build.json
```
