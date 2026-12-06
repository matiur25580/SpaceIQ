# Milestone 2 — Workplace operations

## Delivered scope
- Organization registration and login, salted scrypt password hashing, 15-minute HMAC-SHA256 signed access tokens and opaque refresh sessions stored as SHA-256 hashes.
- Refresh rotation is atomic per stored refresh session; logout revokes the supplied refresh session. Each authenticated request re-checks current organization membership and resolves the current role.
- Tenant-scoped location, floor and space inventory APIs with pagination, organization-scoped unique codes, role-gated writes and audit events.
- Space reservation creation with future-time validation, maximum 24-hour duration, tenant-scoped resource checks and overlap detection. A confirmed reservation can be cancelled by its owner or a workplace administrator.
- React operator console for account creation/sign-in, locations, desks/rooms and reservations. Expired access tokens trigger refresh rotation.

## Roles
- owner / admin / workplace_manager: create locations, floors and spaces; cancel other users' reservations.
- member / viewer: browse tenant inventory and create or cancel their own reservations.

## API overview
- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`
- `GET /api/v1/me`
- `GET|POST /api/v1/sites`, `GET /api/v1/sites/:siteId/floors`, `POST /api/v1/floors`
- `GET|POST /api/v1/spaces`
- `GET|POST /api/v1/bookings`, `PATCH /api/v1/bookings/:bookingId/cancel`

All business-resource queries include the organization resolved from the signed token and current membership. Client-supplied organization IDs are not accepted as authorization scope. API validation failures return 422; duplicate resource codes return 409.

## Security and deployment notes
- Set a unique random `AUTH_SECRET` of at least 32 characters in every environment; the known local-development fallback is rejected in production.
- Refresh tokens are opaque and stored server-side only as hashes. The browser currently stores tokens in localStorage for this portfolio implementation; a hardened deployment should move refresh credentials to Secure, HttpOnly, SameSite cookies and apply a CSRF strategy.
- Booking overlap is checked before insertion. A high-concurrency production booking service should additionally serialize allocation per space or use a transactional reservation strategy to prevent simultaneous conflicting requests.
- Audit events are append-oriented application records; database-level immutable retention and export controls are deployment concerns.
- No SSO, calendar provider, floor-plan GIS, occupancy sensor, visitor-management integration, payment or workplace utilization analytics is connected.


# Milestone 3 — Workplace demand & utilization intelligence

## Delivered capabilities
- Organization-scoped reservation analytics with an optional site filter and a bounded date window (maximum 90 days).
- Reservation totals by lifecycle state, booked hours (cancelled reservations excluded), and unique spaces with bookings.
- Demand breakdown by site and space type, daily reservation-start trends and peak reservation start hours.
- Per-space demand by weekday for a bounded date window.
- React dashboard for booked-hour trends, location demand, space-type demand and peak reservation hours.

## API
- `GET /api/v1/analytics/overview?siteId=&from=&to=` — organization-wide or site-specific reservation analytics. Defaults to the previous 30 days.
- `GET /api/v1/analytics/spaces/:spaceId/demand?from=&to=` — weekday demand profile for one organization-owned space.

## Interpretation boundaries
This milestone calculates demand from reservation records only. Booked hours are clipped to the requested date window and cancelled reservations are excluded from booked-hour totals. The system does not infer actual occupancy, employee attendance, desk presence, utilization percentages against assumed working hours, or real-estate optimization recommendations. No occupancy sensors, Wi-Fi presence, access-control or calendar integrations are connected.
