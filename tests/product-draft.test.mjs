import assert from "node:assert/strict";
import test from "node:test";
import {
  INITIAL_PRODUCT,
  PRODUCT_DRAFT_VERSION,
  buildProductPayload,
  firstInvalidProductStep,
  parseProductDraft,
  productDraftKey,
  validateProduct,
} from "../src/features/merchant/products/product-draft.js";
const valid = {
  ...INITIAL_PRODUCT,
  farmId: "approved-farm",
  name: " Fresh harvest ",
  quantity: "2.5",
  price: "12.50",
};
const approved = ["approved-farm"];

test("a valid fixed-price harvest supports fractional quantities", () => {
  assert.deepEqual(validateProduct(valid, approved), {});
  const body = buildProductPayload(valid);
  assert.equal(body.quantity, 2.5);
  assert.equal(body.fixedPrice, 12.5);
  assert.equal(body.name, "Fresh harvest");
  assert.equal(body.auctionEndAt, undefined);
});

test("draft farms must still be approved before publishing", () => {
  assert.equal(validateProduct(valid, []).farmId, "errFarm");
  assert.equal(firstInvalidProductStep(validateProduct(valid, [])), 0);
});

test("invalid numeric inputs cannot reach the product API", () => {
  for (const value of ["", "0", "-1", "Infinity", "NaN", "1e999"]) {
    const errors = validateProduct(
      { ...valid, quantity: value, price: value },
      approved,
    );
    assert.equal(errors.quantity, "errQty");
    assert.equal(errors.price, "errPrice");
    assert.equal(firstInvalidProductStep(errors), 1);
  }
});

test("auction length must be whole hours between 1 and 720", () => {
  for (const duration of ["0", "1.5", "-2", "abc"])
    assert.equal(
      validateProduct({ ...valid, saleMethod: "auction", duration }, approved)
        .duration,
      "errDuration",
    );
  assert.equal(
    validateProduct(
      { ...valid, saleMethod: "auction", duration: "721" },
      approved,
    ).duration,
    "errDurationMax",
  );
  assert.deepEqual(
    validateProduct(
      { ...valid, saleMethod: "auction", duration: "720" },
      approved,
    ),
    {},
  );
});

test("auction timing starts at publishing, not at draft creation", () => {
  const body = buildProductPayload(
    { ...valid, saleMethod: "auction", duration: "24" },
    Date.UTC(2030, 0, 1),
  );
  assert.equal(body.auctionEndAt, "2030-01-02T00:00:00.000Z");
  assert.equal(body.auctionStartPrice, 12.5);
  assert.equal(body.auctionDurationHours, 24);
  assert.equal(body.fixedPrice, undefined);
});

test("switching back to farm pickup does not submit stale driver details", () => {
  const body = buildProductPayload({
    ...valid,
    driverName: "Old Driver",
    driverPhone: "123",
  });
  assert.equal(body.driverName, undefined);
  assert.equal(body.driverPhone, undefined);
});

test("drafts are separated by account and require a supported version", () => {
  assert.notEqual(
    productDraftKey("merchant-one"),
    productDraftKey("merchant-two"),
  );
  for (const raw of [
    null,
    "broken JSON",
    "{}",
    JSON.stringify({ version: 99, values: valid }),
  ])
    assert.equal(parseProductDraft(raw), null);
});

test("restored drafts retain text and step without restoring files or extra fields", () => {
  const draft = parseProductDraft(
    JSON.stringify({
      version: PRODUCT_DRAFT_VERSION,
      values: {
        ...valid,
        accessToken: "not-a-product-field",
        files: ["old-file"],
      },
      step: 2,
    }),
  );
  assert.equal(draft.step, 2);
  assert.equal(draft.values.name, valid.name);
  assert.equal(draft.values.accessToken, undefined);
  assert.equal(draft.values.files, undefined);
});

test("invalid restored options and steps fall back to supported values", () => {
  const draft = parseProductDraft(
    JSON.stringify({
      version: PRODUCT_DRAFT_VERSION,
      values: {
        saleMethod: "invalid",
        deliveryMethod: "invalid",
        unit: "invalid",
        name: null,
      },
      step: 999,
    }),
  );
  assert.equal(draft.step, 3);
  assert.equal(draft.values.saleMethod, "fixed");
  assert.equal(draft.values.deliveryMethod, "from_farm");
  assert.equal(draft.values.unit, "kg");
  assert.equal(draft.values.name, "");
});
