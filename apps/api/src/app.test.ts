import {describe,it,expect} from "vitest";
import request from "supertest";
import {app} from "./app.js";

describe("SpaceIQ API foundation",()=>{
  it("exposes liveness without database dependency",async()=>{
    const r=await request(app).get("/health/live");
    expect(r.status).toBe(200);
    expect(r.body).toEqual({status:"ok"});
  });
  it("returns stable not found response",async()=>{
    const r=await request(app).get("/missing");
    expect(r.status).toBe(404);
    expect(r.body.error.code).toBe("NOT_FOUND");
  });
  it("describes only implemented platform capabilities",async()=>{
    const r=await request(app).get("/api/v1/platform");
    expect(r.status).toBe(200);
    expect(r.body.integrations).toEqual([]);
  });
  it("validates registration inputs",async()=>{
    const r=await request(app).post("/api/v1/auth/register").send({email:"bad"});
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("SpaceIQ tenant operations access control",()=>{
  it.each([
    ["GET","/api/v1/me"],
    ["GET","/api/v1/sites"],
    ["POST","/api/v1/sites"],
    ["GET","/api/v1/sites/000000000000000000000001/floors"],
    ["POST","/api/v1/floors"],
    ["GET","/api/v1/spaces"],
    ["POST","/api/v1/spaces"],
    ["GET","/api/v1/bookings"],
    ["POST","/api/v1/bookings"],
    ["PATCH","/api/v1/bookings/000000000000000000000001/cancel"],
    ["PATCH","/api/v1/bookings/000000000000000000000001/check-in"],
    ["PATCH","/api/v1/bookings/000000000000000000000001/check-out"],
    ["GET","/api/v1/analytics/overview"],
    ["GET","/api/v1/analytics/spaces/000000000000000000000001/demand"],
    ["POST","/api/v1/visitors"],
    ["GET","/api/v1/visitors"],
    ["GET","/api/v1/visitors/000000000000000000000001"],
    ["PATCH","/api/v1/visitors/000000000000000000000001/check-in"],
    ["PATCH","/api/v1/visitors/000000000000000000000001/check-out"],
    ["PATCH","/api/v1/visitors/000000000000000000000001/cancel"],
    ["GET","/api/v1/occupancy/current"]
  ])("rejects unauthenticated %s %s",async(method,path)=>{
    const r=await request(app)[method.toLowerCase() as "get"|"post"|"patch"](path).send({});
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("UNAUTHENTICATED");
  });
  it("rejects malformed bearer tokens",async()=>{
    const r=await request(app).get("/api/v1/sites").set("Authorization","Bearer not-a-valid-token");
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("INVALID_TOKEN");
  });
});
