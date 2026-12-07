import{describe,it,expect}from"vitest";import{createAccessToken,hashPassword,verifyAccessToken,verifyPassword}from"./security.js";
describe("SpaceIQ security primitives",()=>{it("hashes passwords with per-password salts",async()=>{const a=await hashPassword("a-long-test-password");const b=await hashPassword("a-long-test-password");expect(a).not.toBe(b);expect(await verifyPassword("a-long-test-password",a)).toBe(true);expect(await verifyPassword("wrong-password",a)).toBe(false);});it("signs and verifies organization-scoped access tokens",()=>{const token=createAccessToken({sub:"user-1",org:"org-1",role:"owner"});expect(verifyAccessToken(token)).toMatchObject({sub:"user-1",org:"org-1",role:"owner"});});it("rejects a tampered access token",()=>{const token=createAccessToken({sub:"user-1",org:"org-1",role:"owner"});expect(()=>verifyAccessToken(token.slice(0,-2)+"xx")).toThrow();});});

import {safeQuery} from "./operations.js";

describe("workplace search query sanitization",()=>{
  it("removes regex operators from user-provided search terms",()=>{
    expect(safeQuery("desk.*(north)+")).toBe("desknorth");
    expect(safeQuery("A-12 floor_3")).toBe("A-12 floor_3");
  });
});
