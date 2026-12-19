import assert from "node:assert/strict";
import test from "node:test";
import {
  orderGuidance,
  progress,
  statusKey,
  isStopped,
} from "../src/features/orders/order-status.js";

test("payment and receipt actions only appear in their valid order states", () => {
  assert.equal(
    orderGuidance({ status: "awaiting-payment", deliveryStatus: "DELIVERED" })
      .action,
    "pay",
  );
  assert.equal(
    orderGuidance({ status: "accepted", deliveryStatus: "delivered" }).action,
    "confirm",
  );
  assert.equal(
    orderGuidance({ status: "pending", deliveryStatus: "DELIVERED" }).action,
    null,
  );
  assert.equal(orderGuidance({ status: "completed" }).action, "rate");
});
test("terminal order states override stale delivery details", () => {
  for (const [status, message] of [
    ["cancelled", "msgCancelled"],
    ["rejected", "msgRejected"],
    ["refunded", "msgRefunded"],
  ]) {
    const order = { status, deliveryStatus: "PREPARING" };
    assert.deepEqual(orderGuidance(order), { message, action: null });
    assert.equal(isStopped(order), true);
  }
});
test("unknown states never imply a successful payment", () => {
  assert.deepEqual(
    orderGuidance({ status: "new-backend-state", deliveryStatus: "DELIVERED" }),
    { message: "msgUnknown", action: null },
  );
});
test("accepted orders show the current delivery stage", () => {
  for (const [deliveryStatus, message] of [
    ["PREPARING", "msgPreparing"],
    ["IN_DELIVERY", "msgInDelivery"],
    ["READY_PICKUP", "msgReadyPickup"],
  ]) {
    assert.equal(
      orderGuidance({ status: "ACCEPTED", deliveryStatus }).message,
      message,
    );
    assert.equal(
      statusKey({ status: "ACCEPTED", deliveryStatus }),
      deliveryStatus,
    );
  }
});
test("stale delivered values do not mark unpaid orders as delivered", () => {
  assert.deepEqual(
    progress({ status: "PENDING", deliveryStatus: "DELIVERED" }),
    [true, false, false, false, false],
  );
  assert.deepEqual(
    progress({ status: "AWAITING_PAYMENT", deliveryStatus: "DELIVERED" }),
    [true, true, false, false, false],
  );
});
test("delivery and completion advance the order timeline in sequence", () => {
  assert.deepEqual(
    progress({ status: "ACCEPTED", deliveryStatus: "DELIVERED" }),
    [true, true, true, true, false],
  );
  assert.deepEqual(progress({ status: "COMPLETED" }), [
    true,
    true,
    true,
    true,
    true,
  ]);
});
