# y12w — Agent Guide

## Repo layout

Minimal single-package NestJS backend under `app/backend/`. **No frontend** yet.
**No tests exist** (zero `*.spec.ts` files, no `test/` dir, no e2e config).

## Commands (run from `app/backend/`)

| Action | Command |
|--------|---------|
| dev server (watch) | `npm run start:dev` |
| build | `npm run build` (`nest build`, includes typecheck) |
| lint | `npm run lint` (ESLint flat config) |
| format | `npm run format` (Prettier) |
| unit tests | `npm test` — currently **no tests exist** |
| e2e tests | `npm run test:e2e` — config file missing, no tests |
| Prisma generate | `npx prisma generate` |
| Prisma migrate | `npx prisma migrate dev` |

## Key quirks

- **JWT from cookies**, not `Authorization` header — reads `req.cookies.access_token`.
- **Zod v4** for validation, not Zod v3. API surface differs.
- **Prisma client** outputs CommonJS (`moduleFormat: "cjs"`), gitignored at `generated/prisma/`.
- **ESLint** uses flat config (`eslint.config.mjs`).
- **`tsconfig.json`**: `noImplicitAny: false`, `module: nodenext` with `strictNullChecks: true`.
- **CORS** credentials mode enabled, origin from `FRONTEND_URL` env var.
- **Auth**: JWT cookie + Passport (Google OAuth, GitHub OAuth). Passwords hashed with argon2.
- **API docs** at `/docs` via Swagger + Scalar.

## Gotchas

- **No CI/CD** configured. No pre-commit hooks, no task runner.
- **`.env` contains live secrets** (GitHub OAuth, JWT secret, DB password). Do not commit.
- All NestJS modules use `@Module` decorators (standard NestJS structure).
- Prisma schema lives at `prisma/schema.prisma`, data source is PostgreSQL.
- Coverage output goes to `coverage/`.
