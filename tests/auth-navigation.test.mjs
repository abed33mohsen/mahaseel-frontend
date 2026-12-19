import assert from "node:assert/strict";
import test from "node:test";
import { safeNext, homeFor } from "../src/features/auth/auth-navigation.js";
test("login return paths cannot leave the site through URL normalization", () => {
  for (const value of [
    undefined,
    null,
    "",
    "https://other.test",
    "//other.test",
    "/\\other.test",
    "/\n/other.test",
    "/\t/other.test",
    "javascript:alert(1)",
  ])
    assert.equal(safeNext(value), null);
});
test("safe return paths retain their query and fragment", () => {
  assert.equal(
    safeNext("/orders/abc?tab=details#payment"),
    "/orders/abc?tab=details#payment",
  );
  assert.equal(safeNext("/market?q=red grapes"), "/market?q=red%20grapes");
});
test("role home pages handle backend and frontend role casing", () => {
  assert.equal(homeFor("admin"), "/admin");
  assert.equal(homeFor("MERCHANT"), "/merchant/orders");
  assert.equal(homeFor("buyer"), "/market");
  assert.equal(homeFor(undefined), "/market");
});
