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

API and security references: [API documentation](docs/API.md) · [Security test matrix](docs/security-test-matrix.md).\n\nSee [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/MILESTONE-2-WORKPLACE-OPERATIONS.md](docs/MILESTONE-2-WORKPLACE-OPERATIONS.md). Utilization, occupancy telemetry, external calendar integrations and visitor workflows are not implemented in these milestones.

- **M3 — Workplace demand intelligence:** reservation-based booked-hour analytics, location/space-type demand, weekday patterns and peak booking times; not physical occupancy measurement.

- **M4 — Visitor & occupancy management:** visitor invitations and front-desk check-in/out, reservation check-in/out and an auditable occupancy ledger based on explicit arrival/departure events.


---

## Enterprise project guide

### Product positioning
Workplace and facilities teams manage buildings, rooms, occupancy observations, workplace demand, bookings, space changes and portfolio utilization.

### Capability map
- Space utilization command center
- Building and floor portfolio
- Room and zone inventory
- Occupancy observation workspace
- Workplace demand planning
- Desk and room booking overview
- Capacity and utilization trends
- Portfolio cost allocation
- Space change requests
- Move and churn coordination
- Workplace experience feedback
- Portfolio governance reports

### Architecture and engineering approach
Build on the repository's existing React, TypeScript, Express and MongoDB/Mongoose foundation. Keep domain rules and authorization in the API, validate untrusted input at boundaries, and preserve tenant scope and auditable workflow decisions where implemented.

### Security and operational guidance
- Keep production secrets outside source control; use managed secret injection and HTTPS.
- Apply least privilege, bounded pagination, validated lifecycle transitions and server-side authorization.
- Treat the frontend as a user-experience layer, not a security boundary.
- The feature and integration boundaries documented in the milestone notes remain authoritative.

### Quality gates
Run the repository's documented typecheck, test, lint/format and build commands before release. Verify CI against the exact commit being reviewed.

### Industry-aligned roadmap candidates
Potential future investments include SSO/MFA, lifecycle-based provisioning, event-driven integrations with retry/idempotency contracts, richer observability and service objectives, accessibility verification, retention controls, recovery exercises and threat-model review. These are candidates, not claims of delivered functionality.

## Illustrative dashboard gallery
The 12 dashboard concepts below are arranged in a **single vertical column**. All records, counts and chart values are fictional sample data. These are illustrative mockups, not captured product screenshots, live metrics or proof that every pictured workflow is implemented.

![SpaceIQ — 12 illustrative dashboard concepts](docs/assets/dashboard-gallery.svg)

1. **Space utilization command center** — A concept view showing the workflow context, operational signals and review priorities for space utilization command center.
2. **Building and floor portfolio** — A concept view showing the workflow context, operational signals and review priorities for building and floor portfolio.
3. **Room and zone inventory** — A concept view showing the workflow context, operational signals and review priorities for room and zone inventory.
4. **Occupancy observation workspace** — A concept view showing the workflow context, operational signals and review priorities for occupancy observation workspace.
5. **Workplace demand planning** — A concept view showing the workflow context, operational signals and review priorities for workplace demand planning.
6. **Desk and room booking overview** — A concept view showing the workflow context, operational signals and review priorities for desk and room booking overview.
7. **Capacity and utilization trends** — A concept view showing the workflow context, operational signals and review priorities for capacity and utilization trends.
8. **Portfolio cost allocation** — A concept view showing the workflow context, operational signals and review priorities for portfolio cost allocation.
9. **Space change requests** — A concept view showing the workflow context, operational signals and review priorities for space change requests.
10. **Move and churn coordination** — A concept view showing the workflow context, operational signals and review priorities for move and churn coordination.
11. **Workplace experience feedback** — A concept view showing the workflow context, operational signals and review priorities for workplace experience feedback.
12. **Portfolio governance reports** — A concept view showing the workflow context, operational signals and review priorities for portfolio governance reports.
