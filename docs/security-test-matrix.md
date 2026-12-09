# SpaceIQ security test matrix

This matrix separates automated evidence from remaining assurance work. A missing test is an assurance gap, not proof of an exploitable vulnerability.

## Current automated evidence

| Area | Existing evidence | Limitation |
|---|---|---|
| HTTP foundation | Liveness, stable 404, public platform metadata and registration validation tests | Readiness is not exercised against controlled MongoDB connection states |
| Authentication boundary | Existing unauthenticated checks for sites, spaces, bookings, visitors, occupancy and analytics; integration verifies membership removal invalidates existing access | No exhaustive role matrix for every route |
| Session/security primitives | Unit tests plus MongoDB-backed concurrent refresh rotation, replay rejection and logout revocation | Expiry-window boundary and multiple-device session management still need broader coverage |
| Tenant isolation | MongoDB-backed two-organization site/floor checks and visitor list/detail isolation; concurrent booking integration proves one reservation wins for an overlapping space/time slot | Booking, analytics, audit and all parent-reference permutations need additional tenant fixtures |
| Visitor and occupancy workflows | MongoDB-backed visitor invitation, cross-tenant visibility, check-in, active occupancy, check-out and closed-ledger verification | Booking-derived occupancy and concurrent check-in/out race cases remain open |

## Prioritized gaps

### P0 — before production exposure
- Two-organization isolation tests for sites, floors, spaces, bookings, visitors, occupancy events, analytics and audit records.
- Role matrix for owner/admin/workplace_manager/member across every mutation and privileged occupancy/visitor endpoint.
- Token tests for expired/tampered/wrong-organization claims and membership revocation after token issuance.
- Refresh-token rotation replay, logout revocation, concurrent refresh and session expiry tests.
- MongoDB-backed concurrent booking tests prove that only one overlapping reservation succeeds. The booking endpoint serializes writes with a per-space, expiring database lock before checking conflicts and creating the reservation.

### P1 — high value
- Cross-tenant parent-reference tests for site/floor/space and visitor site IDs.
- Visitor check-in time-window, host visibility, manager override and check-out ledger consistency tests.
- Booking owner-versus-manager cancel/check-in/check-out authorization tests and invalid lifecycle transitions.
- Audit actor/tenant attribution, append-only behavior and sensitive-field exclusion.
- Analytics date-window, tenant filtering, site filter and cancelled-booking treatment tests.
- Query pagination bounds, regex sanitization and malformed ObjectId tests.

### P2 — operational hardening
- Readiness and startup/shutdown tests with MongoDB connected/disconnected.
- CORS origin and security-header regression tests.
- Rate limiting and account-enumeration review for registration/login/refresh.
- Structured log redaction, request correlation, backup/restore and retention verification.
- Dependency/container scanning and threat-model review for visitor personal data and occupancy-ledger misuse.

## Validation

Run `npm run typecheck`, `npm test`, `npm run audit` and `npm run build` from the repository root. CI evidence applies only to the exact commit and workflow run shown on the PR. No production deployment or external integration validation is implied.
