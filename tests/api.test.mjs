import assert from "node:assert/strict";
import test from "node:test";
import { normalizeApiUrl, DEFAULT_API_URL } from "../src/lib/api/api-config.js";
import { ApiError, apiErrorFrom, readBody } from "../src/lib/api/api-core.js";

test("API URLs trim whitespace and every trailing slash", () => {
  assert.equal(
    normalizeApiUrl("  https://backend.example/api/v1///  "),
    "https://backend.example/api/v1",
  );
});

test("missing and blank API URLs use the shared default", () => {
  for (const value of [undefined, null, "", "   "]) {
    assert.equal(normalizeApiUrl(value), DEFAULT_API_URL);
  }
});

test("server URL fallback can use the configured public URL", () => {
  assert.equal(
    normalizeApiUrl("", "https://public.example/api/v1/"),
    "https://public.example/api/v1",
  );
  assert.equal(
    normalizeApiUrl(
      "http://internal:4000/api/v1/",
      "https://public.example/api/v1",
    ),
    "http://internal:4000/api/v1",
  );
});

test("JSON response bodies retain their shape", async () => {
  assert.deepEqual(await readBody(Response.json({ data: [1, 2] })), {
    data: [1, 2],
  });
});

test("empty responses including HTTP 204 return null", async () => {
  assert.equal(await readBody(new Response(null, { status: 204 })), null);
});

test("non-JSON backend errors remain readable", async () => {
  assert.equal(
    await readBody(new Response("Backend unavailable")),
    "Backend unavailable",
  );
});

test("validation errors preserve status, body, and all messages", () => {
  const body = { message: ["Name required", "Invalid email"] };
  const error = apiErrorFrom(new Response(null, { status: 400 }), body);
  assert.ok(error instanceof ApiError);
  assert.equal(error.status, 400);
  assert.equal(error.message, "Name required, Invalid email");
  assert.equal(error.body, body);
});

test("missing error messages fall back to the HTTP status text", () => {
  const error = apiErrorFrom(
    new Response(null, { status: 503, statusText: "Service Unavailable" }),
    null,
  );
  assert.equal(error.message, "Service Unavailable");
});
