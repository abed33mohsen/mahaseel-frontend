export const STATUS_KEYS = ["PENDING", "AWAITING_PAYMENT", "ACCEPTED", "REJECTED", "CANCELLED", "COMPLETED", "REFUNDED", "PREPARING", "IN_DELIVERY", "READY_PICKUP", "DELIVERED"];
/** Case/format-insensitive, so it works whether the enums are 'IN_DELIVERY', 'in_delivery' or 'in-delivery'. */
export const norm = (s) => {
    const k = String(s ?? "").trim().toUpperCase().replace(/[\s-]+/g, "_");
    return k === "IN_ACTIVE" ? "INACTIVE" : k; // ProductStatus.INACTIVE is spelled 'in-active' on the backend
};
const known = (s) => STATUS_KEYS.includes(s);
/** The one label a buyer cares about: once paid, the delivery stage replaces plain "accepted". */
export function statusKey(o) {
    const s = norm(o.status);
    const d = norm(o.deliveryStatus);
    if (s === "ACCEPTED" && known(d))
        return d;
    return known(s) ? s : null;
}
const TONES = {
    PENDING: "wait",
    AWAITING_PAYMENT: "pay",
    ACCEPTED: "go",
    PREPARING: "go",
    IN_DELIVERY: "go",
    READY_PICKUP: "go",
    DELIVERED: "go",
    COMPLETED: "done",
    REJECTED: "stop",
    CANCELLED: "stop",
    REFUNDED: "stop",
};
export const toneOf = (k) => (k ? TONES[k] : "wait");
export const isStopped = (o) => ["REJECTED", "CANCELLED", "REFUNDED"].includes(norm(o.status));
/** [sent, accepted, paid, delivered, receipt confirmed] */
export function progress(o) {
    const s = norm(o.status);
    const completed = s === "COMPLETED";
    const paid = s === "ACCEPTED" || completed;
    const accepted = paid || s === "AWAITING_PAYMENT";
    const delivered = (paid && norm(o.deliveryStatus) === "DELIVERED") || completed;
    return [true, accepted, paid, delivered, completed];
}

/** Buyer guidance follows the order state first; stale delivery values cannot override it. */
export function orderGuidance(order) {
    const status = norm(order.status);
    if (status === "PENDING") return { message: "msgPending", action: null };
    if (status === "AWAITING_PAYMENT") return { message: "msgPay", action: "pay" };
    if (status === "COMPLETED") return { message: "msgCompleted", action: "rate" };
    if (status === "REJECTED") return { message: "msgRejected", action: null };
    if (status === "CANCELLED") return { message: "msgCancelled", action: null };
    if (status === "REFUNDED") return { message: "msgRefunded", action: null };
    if (status !== "ACCEPTED") return { message: "msgUnknown", action: null };
    const delivery = norm(order.deliveryStatus);
    if (delivery === "DELIVERED") return { message: "msgDelivered", action: "confirm" };
    if (delivery === "IN_DELIVERY") return { message: "msgInDelivery", action: null };
    if (delivery === "READY_PICKUP") return { message: "msgReadyPickup", action: null };
    if (delivery === "PREPARING") return { message: "msgPreparing", action: null };
    return { message: "msgPaid", action: null };
}
