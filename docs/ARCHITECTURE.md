# SpaceIQ architecture — Milestone 1

## Workspace
SpaceIQ is a TypeScript monorepo with two independently built workspaces:
- `apps/api`: Node.js 22, Express 5, Mongoose, Zod environment validation and Pino structured logging.
- `apps/web`: React 19, TypeScript and Vite, with a responsive workplace-intelligence overview.

## API boundaries
The API exposes liveness and readiness probes plus public platform metadata under `/api/v1/platform`. The readiness probe reports MongoDB connection state. HTTP security headers, explicit CORS origin, bounded JSON parsing, request-finish logging, stable 404 and centralized error responses are configured centrally.

## Operational principles
The dashboard contains no fabricated utilization, reservation, occupancy or workplace data. The first milestone is infrastructure-only. Organization tenancy, space inventory, reservations, visitor workflows, occupancy evidence and analytics are intentionally deferred to later milestones.

## Local development
Copy `.env.example` to `.env`, install dependencies with `npm install`, and start MongoDB. Run `npm run dev` for API and web development servers. Run `npm run typecheck`, `npm test`, `npm run audit` and `npm run build` before proposing changes.

Docker Compose provisions MongoDB, the API and static web dashboard. Production secrets, network policies, backups and deployment-specific observability must be configured by the deployment environment.
