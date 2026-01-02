# Auth Service

Auth microservice built with Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT (access + refresh) and Argon2 password hashing. It follows a clean multi-layer architecture (config, domain, application, infra) and exposes authentication endpoints ready to be consumed by other services.

## Tech Stack

- Node.js 18+
- Express + TypeScript
- Prisma ORM + PostgreSQL
- Argon2 password hashing
- JWT access/refresh tokens (15 minutes / 7 days)
- Zod for validation

## Folder Structure

```
auth-service/
  src/
    app.ts
    server.ts
    config/
      env.ts
      cors.ts
    domain/
      entities/User.ts
      repositories/IUserRepository.ts
    infra/
      http/
        routes/auth.routes.ts
        controllers/AuthController.ts
      db/prisma.ts
      repositories/UserRepository.ts
    application/
      services/AuthService.ts
      services/TokenService.ts
  prisma/schema.prisma
  .env.example
  package.json
  tsconfig.json
```

## Prerequisites

- Node.js 18+
- npm 9+
- Docker (recommended for PostgreSQL)

## Configuration

1. Copy the environment template and adjust secrets/connection string:

   ```bash
   cd auth-service
   cp .env.example .env
   ```

2. Update `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and (optionally) `USE_SQLITE_TEST_DB`.

## Database (PostgreSQL + Prisma)

Spin up PostgreSQL locally using Docker:

```bash
docker run --name auth-db \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=authdb \
  -p 5432:5432 \
  -d postgres:16
```

Install dependencies and apply migrations:

```bash
npm install
npx prisma migrate dev --name init
npx prisma generate
```

> The `DATABASE_URL` from `.env` must match the container credentials/host.

## Testing (SQLite-backed)

Unit tests run against an isolated SQLite database defined in `.env.test`. Before running the suite the first time, synchronize the Prisma client and schema for the SQLite datasource:

```bash
# From the auth-service folder
npm run prisma:test:generate   # generates the SQLite Prisma client in node_modules/@prisma-test/client
npm run prisma:test:push       # applies the schema (creates tmp/auth-test.db)
```

Then execute tests (with coverage):

```bash
npm run test:coverage          # loads .env.test automatically
```

> The test setup auto-creates the `tmp/` directory for the SQLite file. Delete `tmp/auth-test.db` whenever you want a clean slate.

## Running the Service

Start the development server (with hot reload) at `http://localhost:3001`:

```bash
npm run dev
```

For a production build:

```bash
npm run build
node dist/server.js
```

## Available Scripts

- `npm run dev` – start server with ts-node-dev
- `npm run build` – type-check and emit JavaScript
- `npm start` – run compiled server from `dist`
- `npm test` – run Jest unit tests
- `npm run test:coverage` – run the Jest suite with coverage reporting (targets 100%)
- `npm run prisma:migrate` – shortcut to `prisma migrate dev`
- `npm run prisma:generate` – regenerate Prisma Client
- `npm run prisma:test:generate` – generate the SQLite Prisma client used in tests
- `npm run prisma:test:push` – push the schema to the SQLite database defined in `.env.test`

## API Reference

All routes are prefixed with `/auth`.

### POST /auth/register

Request body:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "strong-password"
}
```

### POST /auth/login

```json
{
  "email": "jane@example.com",
  "password": "strong-password"
}
```

### POST /auth/refresh

```json
{
  "refreshToken": "<refresh-token>"
}
```

### POST /auth/logout

```json
{
  "refreshToken": "<refresh-token>"
}
```

### GET /auth/me

Requires `Authorization: Bearer <access-token>` header.

## Curl Examples

```bash
# Register
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","password":"secret123"}'

# Login
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"secret123"}'

# Refresh
curl -X POST http://localhost:3001/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<refresh-token>"}'

# Logout
curl -X POST http://localhost:3001/auth/logout \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<refresh-token>"}'

# Current user
curl -X GET http://localhost:3001/auth/me \
  -H "Authorization: Bearer <access-token>"
```

## Notes

- Access tokens expire after 15 minutes; refresh tokens expire after 7 days and are stored hashed in the database.
- When a refresh token is used, the service rotates it (old token is revoked, new one issued).
- Argon2 is used for password hashing; ensure the server has the required build tools if deploying to Linux/Alpine.
