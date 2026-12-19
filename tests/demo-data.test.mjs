import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const {
  validateDemoEnvironment,
  createManifest,
  validateManifest,
  PRODUCTS,
  illustration,
} = require("../scripts/demo-data.cjs");
const local = {
  NODE_ENV: "development",
  DB_HOST: "127.0.0.1",
  DB_NAME: "mahaseel_dev",
  PAYMENT_MODE: "demo",
  UPLOAD_STORAGE: "local",
};
test("demo seed rejects production, remote databases and real payment modes", () => {
  assert.doesNotThrow(() => validateDemoEnvironment(local));
  for (const patch of [
    { NODE_ENV: "production" },
    { DB_HOST: "database.example.test" },
    { DB_NAME: "production" },
    { PAYMENT_MODE: "stripe" },
    { UPLOAD_STORAGE: "cloudinary" },
  ])
    assert.throws(
      () => validateDemoEnvironment({ ...local, ...patch }),
      /No data was changed/,
    );
});
test("each demo copy has distinct passwords and IDs with the three intended roles", () => {
  const first = createManifest(),
    second = createManifest();
  assert.doesNotThrow(() => validateManifest(first));
  for (const role of ["admin", "merchant", "buyer"]) {
    assert.notEqual(
      first.accounts[role].password,
      second.accounts[role].password,
    );
    assert.notEqual(first.accounts[role].id, second.accounts[role].id);
  }
  assert.equal(first.products.filter((p) => p.auction).length, 1);
  assert.equal(
    new Set(Object.values(first.accounts).map((a) => a.password)).size,
    3,
  );
});
test("demo manifest cannot target a real account or an arbitrary image path", () => {
  const realAccount = createManifest();
  realAccount.accounts.admin.email = "real@example.test";
  assert.throws(() => validateManifest(realAccount), /Invalid demo account/);
  const imagePath = createManifest();
  imagePath.products[0].mediaId = "../private";
  assert.throws(() => validateManifest(imagePath), /Invalid demo product/);
  const duplicate = createManifest();
  duplicate.products[1].id = duplicate.products[0].id;
  assert.throws(() => validateManifest(duplicate), /Duplicate IDs/);
});
test("all demo illustrations are self contained and need no image download", () => {
  for (const product of PRODUCTS) {
    assert.match(illustration(product), /^<svg/);
    assert.doesNotMatch(illustration(product), /<image|<script|href=/);
  }
});
