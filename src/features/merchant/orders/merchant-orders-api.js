import { apiGet, apiPut } from "@/lib/api/api-client";
import { normalizePage } from "@/lib/api/pagination";
import { norm } from "@/features/orders/order-status";
export const MERCHANT_ORDERS_PAGE_SIZE = 10;
export const fetchIncoming = async (page) => normalizePage(await apiGet("/orders/incoming", { page, limit: MERCHANT_ORDERS_PAGE_SIZE }), page, MERCHANT_ORDERS_PAGE_SIZE);
export const acceptOrder = (id) => apiPut(`/orders/${id}/accept`);
/** RejectOrderDto: reason (required, ≤ 500). */
export const rejectOrder = (id, reason) => apiPut(`/orders/${id}/reject`, { reason });
/** UpdateOrderStatusDto: status = DeliveryStatus. */
export const updateDelivery = (id, status) => apiPut(`/orders/${id}/status`, { status });
/** Mirrors OrdersService.updateDeliveryStatus: farm pickup goes PREPARING → DELIVERED; driver orders go via IN_DELIVERY / READY_PICKUP. */
export function nextDeliverySteps(o) {
    const d = norm(o.deliveryStatus);
    const driver = norm(o.deliveryMethod) === "DRIVER";
    if (d === "PREPARING")
        return driver ? ["IN_DELIVERY", "READY_PICKUP"] : ["DELIVERED"];
    if ((d === "IN_DELIVERY" || d === "READY_PICKUP") && driver)
        return ["DELIVERED"];
    return [];
}
