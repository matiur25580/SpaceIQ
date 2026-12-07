# SpaceIQ API reference

Base path: `/api/v1`. This document reflects routes currently mounted by `apps/api/src/app.ts` and implemented by the authentication and operations routers. It is not a deployed-service availability guarantee.

## Health and public metadata

| Method | Path | Auth | Contract |
|---|---|---|---|
| GET | `/health/live` | Public | Process liveness; independent of database connectivity |
| GET | `/health/ready` | Public | MongoDB readiness; 200 when connected, otherwise 503 |
| GET | `/api/v1/platform` | Public | Product metadata, implemented capability identifiers and declared integrations |

## Authentication and sessions

| Method | Path | Auth | Contract |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Creates user, organization and owner membership; password 12–128 chars |
| POST | `/api/v1/auth/login` | Public | Verifies credentials and selects the user's earliest membership |
| POST | `/api/v1/auth/refresh` | Refresh token in body | Rotates a one-time refresh token; returns a new access/refresh pair |
| POST | `/api/v1/auth/logout` | Refresh token in body | Revokes the matching refresh session; returns 204 |
| GET | `/api/v1/me` | Bearer | Lists current user's organization memberships |

Access tokens are signed and expire after 15 minutes; refresh sessions expire after 30 days and store token hashes. The operations router revalidates membership on each request. Refresh/logout accept a `refreshToken` JSON property.

## Sites, floors and spaces

| Method | Path | Role | Contract |
|---|---|---|---|
| GET | `/api/v1/sites` | Any member | Tenant-scoped paginated site listing; supports bounded `page`, `limit` and `q` |
| POST | `/api/v1/sites` | owner/admin/workplace_manager | Creates a site; code, name, optional address/timezone |
| GET | `/api/v1/sites/:siteId/floors` | Any member | Lists floors for a tenant-owned site |
| POST | `/api/v1/floors` | owner/admin/workplace_manager | Creates a floor under a tenant-owned site |
| GET | `/api/v1/spaces` | Any member | Tenant-scoped paginated space listing with optional name/code query |
| POST | `/api/v1/spaces` | owner/admin/workplace_manager | Creates a space after validating site and floor ownership |

Space kinds: `desk`, `meeting_room`, `focus_room`, `collaboration`, `other`. Capacity is 1–500; features are bounded. Site/floor/space records are organization-scoped, and floor/space creation validates parent ownership.

## Reservations

| Method | Path | Role | Contract |
|---|---|---|---|
| GET | `/api/v1/bookings` | Any member | Lists tenant bookings with pagination and optional status |
| POST | `/api/v1/bookings` | Any member | Books an available tenant space; future window, max 24 hours, overlap prevention |
| PATCH | `/api/v1/bookings/:bookingId/cancel` | Booking owner or manager role | Cancels a confirmed booking |
| PATCH | `/api/v1/bookings/:bookingId/check-in` | Booking owner or manager role | Records check-in for an active confirmed reservation |
| PATCH | `/api/v1/bookings/:bookingId/check-out` | Booking owner or manager role | Closes active occupancy event and completes the booking |

Booking creation checks space availability and overlapping confirmed/checked-in reservations. Mutations write audit events. Booking status values observed in the implementation include confirmed, checked_in, completed and cancelled.

## Workplace demand analytics

| Method | Path | Role | Contract |
|---|---|---|---|
| GET | `/api/v1/analytics/overview` | Any member | Reservation metrics by summary, site, space kind, day and peak start hour |
| GET | `/api/v1/analytics/spaces/:spaceId/demand` | Any member | Tenant-owned space demand grouped by weekday |

Analytics accept optional `from` and `to` dates; the window is limited to 90 days. These are reservation and booked-hour metrics only, not sensor-measured occupancy, employee presence or physical utilization.

## Visitors and occupancy ledger

| Method | Path | Role | Contract |
|---|---|---|---|
| POST | `/api/v1/visitors` | Any member | Invites a visitor to an active tenant site; creates a unique visitor code |
| GET | `/api/v1/visitors` | Any member | Lists tenant visitors; non-managers see only records they host |
| GET | `/api/v1/visitors/:visitorId` | Any member | Retrieves a tenant visitor; non-managers must be the host |
| PATCH | `/api/v1/visitors/:visitorId/check-in` | owner/admin/workplace_manager | Checks in an invited visitor within the permitted time window |
| PATCH | `/api/v1/visitors/:visitorId/check-out` | owner/admin/workplace_manager | Checks out an active visitor and closes the ledger event |
| PATCH | `/api/v1/visitors/:visitorId/cancel` | Host or manager role | Cancels an invited visitor |
| GET | `/api/v1/occupancy/current` | owner/admin/workplace_manager | Lists up to 500 active, recorded check-in events; optional tenant site filter |

Visitor appointment windows are future-dated and capped at 24 hours. Occupancy reflects explicit booking/visitor check-in events only; it is not passive presence detection.

## Cross-cutting behavior

- Every operations route requires `Authorization: Bearer <accessToken>`; missing/invalid tokens return 401.
- Organization identity is derived from verified token claims and a current membership lookup, not a client-supplied organization ID.
- Mutations on sites, floors and spaces require owner/admin/workplace_manager. Booking and visitor ownership rules are enforced in route handlers.
- Validation failures use 422 with `VALIDATION_ERROR`; other observed errors include `FORBIDDEN` (403), resource-specific 404 codes and conflict/state errors (409).
- JSON request bodies are limited to 128 KB. Helmet and configured-origin CORS middleware are enabled.
- Audit events are written for supported site, floor, space, booking and visitor mutations.
- No external calendar, SSO, sensor telemetry, passive occupancy detection or third-party visitor integration is currently declared.
