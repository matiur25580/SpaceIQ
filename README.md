# SpaceIQ — Workplace Intelligence Platform

Enterprise workplace operations for locations, shared spaces and reservations.

## Milestone 1 — Foundation
TypeScript monorepo with React/Vite, Express, MongoDB/Mongoose, environment validation, structured logging, security middleware, health endpoints, Docker and CI.

## Milestone 2 — Workplace operations
Organization access and membership, tenant-scoped locations/floors/space inventory, booking operations with overlap checks, audit events and a React operator console.

## Local setup
1. Copy `.env.example` to `.env`.
2. Set `AUTH_SECRET` to a unique random value of at least 32 characters.
3. Run `docker compose up --build` for MongoDB and app containers, or install dependencies with `npm install` and run `npm run dev`.
4. Open the web app at `http://localhost:5173` and the API at `http://localhost:4000`.

## Quality checks
`npm run typecheck`, `npm test`, `npm run audit`, `npm run build`.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/MILESTONE-2-WORKPLACE-OPERATIONS.md](docs/MILESTONE-2-WORKPLACE-OPERATIONS.md). Utilization, occupancy telemetry, external calendar integrations and visitor workflows are not implemented in these milestones.

- **M3 — Workplace demand intelligence:** reservation-based booked-hour analytics, location/space-type demand, weekday patterns and peak booking times; not physical occupancy measurement.

- **M4 — Visitor & occupancy management:** visitor invitations and front-desk check-in/out, reservation check-in/out and an auditable occupancy ledger based on explicit arrival/departure events.
