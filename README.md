# SpaceIQ — Workplace Intelligence Platform

SpaceIQ is an enterprise workplace utilization platform for managing offices, desks and shared rooms. Its long-term direction combines reservations, occupancy records, floor plans, visitor coordination and evidence-based space utilization insights.

## Current milestone: Enterprise foundation

This release establishes a TypeScript MERN foundation: React + TypeScript + Vite frontend, Express + TypeScript API, MongoDB/Mongoose connectivity, validated environment configuration, centralized security and error handling, health endpoints, Docker Compose, CI and architecture documentation.

The overview is intentionally illustrative. It does not report live workplace utilization, bookings, occupancy telemetry or visitor activity.

## Quick start

1. Copy `.env.example` to `.env` and adjust local values.
2. Start MongoDB locally or run `docker compose up --build`.
3. Install dependencies with `npm install`.
4. Start services with `npm run dev`.

API: `http://localhost:4000`; web: `http://localhost:5173`.

## Quality commands

- `npm run typecheck`
- `npm test`
- `npm run audit`
- `npm run build`

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for architecture boundaries and roadmap.
