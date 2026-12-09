import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import { app } from "./app.js";

const mongoUri = process.env.MONGODB_URI;
const integration = mongoUri ? describe : describe.skip;

integration("SpaceIQ tenant and visitor occupancy integration", () => {
  beforeAll(async () => {
    await mongoose.connect(mongoUri!);
  });

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();
    await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).createIndexes()));
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  async function register(label: string) {
    const response = await request(app).post("/api/v1/auth/register").send({
      organization: `SpaceIQ ${label}`,
      name: `Test ${label}`,
      email: `${label.toLowerCase()}-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`,
      password: "SpaceIQ-Integration-Password-42!",
    });
    expect(response.status).toBe(201);
    return response.body as {
      user: { id: string };
      organization: { id: string };
      accessToken: string;
      refreshToken: string;
    };
  }

  async function createSite(token: string, code: string) {
    const response = await request(app)
      .post("/api/v1/sites")
      .set("Authorization", `Bearer ${token}`)
      .send({ code, name: `Site ${code}`, timezone: "Asia/Kolkata" });
    expect(response.status).toBe(201);
    return response.body.item as { _id: string; code: string };
  }

  it("isolates sites, floors and spaces between organizations", async () => {
    const tenantA = await register("TenantA");
    const tenantB = await register("TenantB");
    const siteA = await createSite(tenantA.accessToken, "SHARED-01");
    const siteB = await createSite(tenantB.accessToken, "SHARED-01");

    const tenantBSites = await request(app)
      .get("/api/v1/sites")
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(tenantBSites.status).toBe(200);
    expect(tenantBSites.body.items.map((item: { _id: string }) => item._id)).toEqual([siteB._id]);

    const foreignFloors = await request(app)
      .get(`/api/v1/sites/${siteA._id}/floors`)
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(foreignFloors.status).toBe(404);

    const foreignFloorCreate = await request(app)
      .post("/api/v1/floors")
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send({ siteId: siteA._id, code: "F1", name: "Foreign floor", level: 1 });
    expect(foreignFloorCreate.status).toBe(404);
    expect(foreignFloorCreate.body.error.code).toBe("SITE_NOT_FOUND");
  });

  it("scopes visitor visibility and records a complete check-in/check-out occupancy ledger", async () => {
    const tenantA = await register("VisitorHost");
    const tenantB = await register("OtherTenant");
    const site = await createSite(tenantA.accessToken, "VISITOR-01");
    const start = new Date(Date.now() + 5 * 60_000);
    const end = new Date(Date.now() + 65 * 60_000);

    const invitation = await request(app)
      .post("/api/v1/visitors")
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({
        siteId: site._id,
        visitorName: "Integration Visitor",
        visitorEmail: "visitor@example.test",
        purpose: "Security integration verification",
        visitorType: "guest",
        scheduledStart: start.toISOString(),
        scheduledEnd: end.toISOString(),
      });
    expect(invitation.status).toBe(201);
    const visitorId = invitation.body.visitor._id;

    const foreignList = await request(app)
      .get("/api/v1/visitors")
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(foreignList.status).toBe(200);
    expect(foreignList.body.total).toBe(0);

    const foreignDetail = await request(app)
      .get(`/api/v1/visitors/${visitorId}`)
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(foreignDetail.status).toBe(404);

    const checkIn = await request(app)
      .patch(`/api/v1/visitors/${visitorId}/check-in`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`);
    expect(checkIn.status).toBe(200);
    expect(checkIn.body.visitor.status).toBe("checked_in");

    const occupancy = await request(app)
      .get("/api/v1/occupancy/current")
      .set("Authorization", `Bearer ${tenantA.accessToken}`);
    expect(occupancy.status).toBe(200);
    expect(occupancy.body.total).toBe(1);
    expect(occupancy.body.items[0].sourceType).toBe("visitor");

    const checkOut = await request(app)
      .patch(`/api/v1/visitors/${visitorId}/check-out`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`);
    expect(checkOut.status).toBe(200);
    expect(checkOut.body.visitor.status).toBe("checked_out");

    const afterCheckOut = await request(app)
      .get("/api/v1/occupancy/current")
      .set("Authorization", `Bearer ${tenantA.accessToken}`);
    expect(afterCheckOut.status).toBe(200);
    expect(afterCheckOut.body.total).toBe(0);

    const events = mongoose.model("OccupancyEvent");
    const event = (await events.findOne({ sourceType: "visitor", sourceId: visitorId }).lean()) as { status?: string; checkedOutAt?: Date } | null;
    expect(event?.status).toBe("closed");
    expect(event?.checkedOutAt).toBeInstanceOf(Date);
  });


  it("rejects an expired refresh session even before the TTL cleanup worker removes it", async () => {
    const tenant = await register("ExpiredSession");
    const sessions = mongoose.model("RefreshSession");
    await sessions.updateOne(
      { userId: new mongoose.Types.ObjectId(tenant.user.id), revokedAt: null },
      { $set: { expiresAt: new Date(Date.now() - 1_000) } },
    );

    const expired = await request(app)
      .post("/api/v1/auth/refresh")
      .send({ refreshToken: tenant.refreshToken });

    expect(expired.status).toBe(401);
    expect(expired.body.error.code).toBe("INVALID_REFRESH_TOKEN");
  });

  it("uses the current membership role rather than the role captured in an older access token", async () => {
    const tenant = await register("RoleChange");
    const memberships = mongoose.model("Membership");
    await memberships.updateOne(
      {
        userId: new mongoose.Types.ObjectId(tenant.user.id),
        organizationId: new mongoose.Types.ObjectId(tenant.organization.id),
      },
      { $set: { role: "member" } },
    );

    const write = await request(app)
      .post("/api/v1/sites")
      .set("Authorization", `Bearer ${tenant.accessToken}`)
      .send({ code: "ROLE-CHANGE", name: "Must remain protected", timezone: "Asia/Kolkata" });

    expect(write.status).toBe(403);
    expect(write.body.error.code).toBe("FORBIDDEN");
  });

  it("serializes concurrent overlapping bookings for the same space", async () => {
    const tenant = await register("BookingRace");
    const site = await createSite(tenant.accessToken, "BOOKING-RACE");
    const floorResponse = await request(app).post("/api/v1/floors")
      .set("Authorization", `Bearer ${tenant.accessToken}`)
      .send({ siteId: site._id, code: "F1", name: "First floor", level: 1 });
    expect(floorResponse.status).toBe(201);
    const spaceResponse = await request(app).post("/api/v1/spaces")
      .set("Authorization", `Bearer ${tenant.accessToken}`)
      .send({ siteId: site._id, floorId: floorResponse.body.item._id, code: "ROOM-01", name: "Meeting room", kind: "meeting_room", capacity: 8 });
    expect(spaceResponse.status).toBe(201);
    const startsAt = new Date(Date.now() + 60 * 60_000).toISOString();
    const endsAt = new Date(Date.now() + 2 * 60 * 60_000).toISOString();
    const create = () => request(app).post("/api/v1/bookings")
      .set("Authorization", `Bearer ${tenant.accessToken}`)
      .send({ spaceId: spaceResponse.body.item._id, startsAt, endsAt, purpose: "Concurrent booking test" });
    const responses = await Promise.all([create(), create()]);
    expect(responses.map(response => response.status).sort()).toEqual([201, 409]);
    expect(await mongoose.model("Booking").countDocuments({ spaceId: spaceResponse.body.item._id, status: "confirmed" })).toBe(1);
    expect(await mongoose.model("Space").countDocuments({ _id: spaceResponse.body.item._id, bookingLockToken: { $exists: true } })).toBe(0);
  });

  it("enforces current membership and one-time refresh rotation with logout revocation", async () => {
    const tenant = await register("Session");
    const sessions = mongoose.model("RefreshSession");
    const attempts = await Promise.all([
      request(app).post("/api/v1/auth/refresh").send({ refreshToken: tenant.refreshToken }),
      request(app).post("/api/v1/auth/refresh").send({ refreshToken: tenant.refreshToken }),
    ]);
    expect(attempts.map((response) => response.status).sort()).toEqual([200, 401]);
    const rotated = attempts.find((response) => response.status === 200)!;

    const logout = await request(app)
      .post("/api/v1/auth/logout")
      .send({ refreshToken: rotated.body.refreshToken });
    expect(logout.status).toBe(204);

    const replay = await request(app)
      .post("/api/v1/auth/refresh")
      .send({ refreshToken: rotated.body.refreshToken });
    expect(replay.status).toBe(401);

    const memberships = mongoose.model("Membership");
    await memberships.deleteOne({
      userId: new mongoose.Types.ObjectId(tenant.user.id),
      organizationId: new mongoose.Types.ObjectId(tenant.organization.id),
    });
    const revokedAccess = await request(app)
      .get("/api/v1/sites")
      .set("Authorization", `Bearer ${tenant.accessToken}`);
    expect(revokedAccess.status).toBe(401);
    expect(revokedAccess.body.error.code).toBe("MEMBERSHIP_REVOKED");
    expect(await sessions.countDocuments({ userId: tenant.user.id, revokedAt: null })).toBe(0);
  });

  it("serializes concurrent overlapping bookings so only one reservation succeeds", async () => {
    const tenant = await register("ConcurrentBooking");
    const site = await createSite(tenant.accessToken, "BOOKING-RACE");
    const floorResponse = await request(app)
      .post("/api/v1/floors")
      .set("Authorization", `Bearer ${tenant.accessToken}`)
      .send({ siteId: site._id, code: "F1", name: "First floor", level: 1 });
    expect(floorResponse.status).toBe(201);
    const spaceResponse = await request(app)
      .post("/api/v1/spaces")
      .set("Authorization", `Bearer ${tenant.accessToken}`)
      .send({ siteId: site._id, floorId: floorResponse.body.item._id, code: "MR-01", name: "Meeting room", kind: "meeting_room", capacity: 8 });
    expect(spaceResponse.status).toBe(201);

    const startsAt = new Date(Date.now() + 2 * 60 * 60_000).toISOString();
    const endsAt = new Date(Date.now() + 3 * 60 * 60_000).toISOString();
    const createBooking = () => request(app)
      .post("/api/v1/bookings")
      .set("Authorization", `Bearer ${tenant.accessToken}`)
      .send({ spaceId: spaceResponse.body.item._id, startsAt, endsAt, purpose: "Concurrency verification" });
    const results = await Promise.all([createBooking(), createBooking()]);
    expect(results.map((result) => result.status).sort()).toEqual([201, 409]);
    expect(await mongoose.model("Booking").countDocuments({ spaceId: spaceResponse.body.item._id, status: "confirmed" })).toBe(1);
  });

});
