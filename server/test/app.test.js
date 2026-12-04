const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../src/app");

let server;
let baseUrl;

test.before(() => {
  server = app.listen(0);
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

test.after(() => new Promise((resolve, reject) => {
  server.close(error => error ? reject(error) : resolve());
}));

test("health endpoint returns the shared success envelope", async () => {
  const response = await fetch(`${baseUrl}/api/v1/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.status, "healthy");
});

test("unknown API paths return a structured 404 response", async () => {
  const response = await fetch(`${baseUrl}/api/v1/not-a-route`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.equal(body.success, false);
  assert.equal(body.data, null);
});

test("registration rejects invalid input before database access", async () => {
  const response = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "", email: "not-an-email", password: "short" })
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
});

test("login rejects missing credentials before database access", async () => {
  const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({})
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
});

test("session restoration rejects requests without a session cookie", async () => {
  const response = await fetch(`${baseUrl}/api/v1/auth/me`);
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("joining a community requires authentication", async () => {
  const response = await fetch(`${baseUrl}/api/v1/communities/507f1f77bcf86cd799439011/join`, {
    method: "POST"
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("publishing a post requires authentication", async () => {
  const response = await fetch(`${baseUrl}/api/v1/posts`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ body: "A public post without a signed-in account." })
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("event registration requires authentication", async () => {
  const response = await fetch(`${baseUrl}/api/v1/events/507f1f77bcf86cd799439011/register`, {
    method: "POST"
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("opportunity applications require authentication", async () => {
  const response = await fetch(`${baseUrl}/api/v1/opportunities/507f1f77bcf86cd799439011/apply`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({})
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("business directory submissions require authentication", async () => {
  const response = await fetch(`${baseUrl}/api/v1/businesses`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Example", description: "A community business listing for testing." })
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("notifications require an authenticated session", async () => {
  const response = await fetch(`${baseUrl}/api/v1/notifications`);
  const body = await response.json();
  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("moderation queue requires an authenticated moderator", async () => {
  const response = await fetch(`${baseUrl}/api/v1/reports`);
  const body = await response.json();
  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("report submission requires authentication", async () => {
  const response = await fetch(`${baseUrl}/api/v1/reports`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ targetType: "post", targetId: "507f1f77bcf86cd799439011", reason: "spam" })
  });
  const body = await response.json();
  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("profile updates require an authenticated session", async () => {
  const response = await fetch(`${baseUrl}/api/v1/auth/me`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ bio: "A short profile introduction." })
  });
  const body = await response.json();
  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("profile image uploads require an authenticated session", async () => {
  const response = await fetch(`${baseUrl}/api/v1/media/profile/avatar`, { method: "POST" });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("community image uploads require an authenticated session", async () => {
  const response = await fetch(`${baseUrl}/api/v1/media/communities/507f1f77bcf86cd799439011/cover`, { method: "POST" });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("pending directory listings require an authenticated moderator", async () => {
  const response = await fetch(`${baseUrl}/api/v1/businesses/pending`);
  const body = await response.json();
  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});
