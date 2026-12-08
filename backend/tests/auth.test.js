import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/server.js";
import User from "../src/models/User.js";

let mongoServer;
let httpServer;
let baseUrl;

function extractCookie(response, cookieName) {
  const setCookieHeaders = response.headers.getSetCookie
    ? response.headers.getSetCookie()
    : [];
  const match = setCookieHeaders.find((header) =>
    header.startsWith(`${cookieName}=`)
  );
  if (!match) return null;
  const [nameValue] = match.split(";");
  return {
    raw: match,
    pair: nameValue,
    value: nameValue.slice(cookieName.length + 1),
  };
}

describe("IGNITIA Backend Module 1 - Auth & Authorization", () => {
  before(async () => {
    process.env.NODE_ENV = "test";
    process.env.JWT_SECRET =
      "test_jwt_secret_for_automated_verification_only_1234567890";
    process.env.JWT_EXPIRES_IN = "1d";
    process.env.FRONTEND_URL = "http://localhost:5173";

    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);

    const app = createApp();
    await new Promise((resolve) => {
      httpServer = app.listen(0, () => {
        const address = httpServer.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("TEST 1: GET /api/health returns backend running status", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.deepEqual(body, {
      success: true,
      message: "IGNITIA Backend is running",
    });
  });

  it("TEST 2: POST /api/auth/register creates participant and ignores injected role", async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Rahul Sharma",
        email: "rahul@example.com",
        password: "Rahul@123",
        phone: "9876543210",
        college: "ABC College",
        role: "admin",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.user.email, "rahul@example.com");
    assert.equal(body.user.role, "participant");
    assert.equal(body.user.password, undefined);

    const dbUser = await User.findOne({ email: "rahul@example.com" }).select(
      "+password"
    );
    assert.ok(dbUser);
    assert.notEqual(dbUser.password, "Rahul@123");
    assert.equal(dbUser.role, "participant");
  });

  it("TEST 3: POST /api/auth/register rejects duplicate email", async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Rahul Clone",
        email: "RAHUL@example.com",
        password: "Rahul@123",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 409);
    assert.equal(body.success, false);
  });

  let participantCookiePair;

  it("TEST 4: POST /api/auth/login sets HttpOnly cookie and returns safe profile", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:5173",
      },
      body: JSON.stringify({
        email: "rahul@example.com",
        password: "Rahul@123",
      }),
    });
    const body = await res.json();
    const cookie = extractCookie(res, "ignitia_token");

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.user.role, "participant");
    assert.equal(body.user.password, undefined);
    assert.ok(cookie);
    assert.ok(cookie.value.length > 20);
    assert.match(cookie.raw, /HttpOnly/i);
    assert.equal(
      res.headers.get("access-control-allow-origin"),
      "http://localhost:5173"
    );
    assert.equal(res.headers.get("access-control-allow-credentials"), "true");

    participantCookiePair = cookie.pair;
  });

  it("TEST 5: POST /api/auth/login rejects incorrect password", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "rahul@example.com",
        password: "WrongPassword@1",
      }),
    });
    const body = await res.json();
    const cookie = extractCookie(res, "ignitia_token");

    assert.equal(res.status, 401);
    assert.equal(body.success, false);
    assert.equal(cookie, null);
  });

  it("TEST 6: GET /api/auth/me returns authenticated user's profile", async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: participantCookiePair },
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.user.email, "rahul@example.com");
    assert.equal(body.user.role, "participant");
    assert.equal(body.user.password, undefined);
  });

  it("TEST 7: GET /api/auth/me rejects unauthenticated and invalid-token requests", async () => {
    const noCookieRes = await fetch(`${baseUrl}/api/auth/me`);
    const noCookieBody = await noCookieRes.json();
    assert.equal(noCookieRes.status, 401);
    assert.equal(noCookieBody.success, false);

    const badCookieRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: "ignitia_token=tampered.jwt.token" },
    });
    const badCookieBody = await badCookieRes.json();
    assert.equal(badCookieRes.status, 401);
    assert.equal(badCookieBody.success, false);
  });

  it("TEST 8: POST /api/auth/logout clears authentication cookie", async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: { Cookie: participantCookiePair },
    });
    const body = await res.json();
    const cookie = extractCookie(res, "ignitia_token");

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(cookie);
    assert.equal(cookie.value, "");
  });

  it("TEST 9: Role middleware blocks participant from admin/coordinator routes and permits authorized roles", async () => {
    // Participant should get 403 on admin and coordinator routes
    const participantAdminRes = await fetch(
      `${baseUrl}/api/auth/dev/admin-only`,
      {
        headers: { Cookie: participantCookiePair },
      }
    );
    assert.equal(participantAdminRes.status, 403);

    const participantCoordRes = await fetch(
      `${baseUrl}/api/auth/dev/coordinator-only`,
      {
        headers: { Cookie: participantCookiePair },
      }
    );
    assert.equal(participantCoordRes.status, 403);

    // Promote user in DB (simulating dev:set-role) -> coordinator
    await User.updateOne(
      { email: "rahul@example.com" },
      { role: "coordinator" }
    );

    const coordAllowedRes = await fetch(
      `${baseUrl}/api/auth/dev/coordinator-only`,
      {
        headers: { Cookie: participantCookiePair },
      }
    );
    assert.equal(coordAllowedRes.status, 200);

    const coordDeniedAdminRes = await fetch(
      `${baseUrl}/api/auth/dev/admin-only`,
      {
        headers: { Cookie: participantCookiePair },
      }
    );
    assert.equal(coordDeniedAdminRes.status, 403);

    // Promote user in DB -> admin
    await User.updateOne({ email: "rahul@example.com" }, { role: "admin" });

    const adminAllowedRes = await fetch(`${baseUrl}/api/auth/dev/admin-only`, {
      headers: { Cookie: participantCookiePair },
    });
    assert.equal(adminAllowedRes.status, 200);
  });

  it("Deactivated accounts are rejected even with a valid JWT", async () => {
    await User.updateOne({ email: "rahul@example.com" }, { isActive: false });

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: participantCookiePair },
    });
    assert.equal(meRes.status, 403);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "rahul@example.com",
        password: "Rahul@123",
      }),
    });
    assert.equal(loginRes.status, 403);
  });
});
