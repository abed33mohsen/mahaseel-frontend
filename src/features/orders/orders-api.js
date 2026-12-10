import { ApiError, isObj } from "@/lib/api/api-core";
import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/api/api-client";
import { normalizePage } from "@/lib/api/pagination";
export const ORDERS_PAGE_SIZE = 10;
const unwrap = (r) => (isObj(r) && isObj(r.data) && !("id" in r) ? r.data : r);
export const fetchMyOrders = async (page) => normalizePage(await apiGet("/orders/my", { page, limit: ORDERS_PAGE_SIZE }), page, ORDERS_PAGE_SIZE);
export const fetchOrder = async (id) => unwrap(await apiGet(`/orders/${id}`));
export const cancelOrder = async (id) => unwrap(await apiDelete(`/orders/${id}/cancel`));
export const confirmReceipt = async (id) => unwrap(await apiPut(`/orders/${id}/confirm`));
/** Fallback when the order doesn't already carry its Stripe link (`order.payment.gatewayUrl`). */
export async function startPayment(id) {
    const res = unwrap(await apiPost(`/payments/orders/${id}/initiate`));
    if (!res.paymentUrl)
        throw new ApiError(500, "No payment URL returned");
    return res.paymentUrl;
}
