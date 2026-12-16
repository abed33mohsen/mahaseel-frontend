import { isObj } from "@/lib/api/api-core";
import { API_BASE, apiGet, apiPatch, apiPost } from "@/lib/api/api-client";
import { normalizePage } from "@/lib/api/pagination";
export async function fetchUnreadCount() {
    const r = await apiGet("/notifications/unread/count");
    const v = isObj(r) ? (isObj(r.data) ? (r.data.count ?? r.data.unread) : (r.data ?? r.count ?? r.unread)) : r;
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
}
export async function fetchUnread() {
    const r = await apiGet("/notifications/unread", { limit: 10 });
    const list = Array.isArray(r) ? r : isObj(r) ? (Array.isArray(r.items) ? r.items : Array.isArray(r.data) ? r.data : []) : [];
    return list;
}
export const markRead = (id) => apiPatch(`/notifications/${id}/read`);
export const markAllRead = () => apiPatch("/notifications/read-all");
const clean = (s) => (s ?? "").replace(/https?:\/\/\S+/g, "").trim();
export const notifTitle = (n, locale) => clean(locale === "ar" ? n.titleAr || n.title : n.title || n.titleAr);
export const notifBody = (n, locale) => clean(locale === "ar" ? n.bodyAr || n.body : n.body || n.bodyAr);
export const NOTIFICATIONS_PAGE_SIZE = 20;
export const fetchNotifications = async (page) => normalizePage(await apiGet("/notifications", { page, limit: NOTIFICATIONS_PAGE_SIZE }), page, NOTIFICATIONS_PAGE_SIZE);
export function notificationHref(n, role) {
    if (n.type?.startsWith("account_"))
        return "/account";
    const id = n.referenceId;
    if (!id)
        return null;
    if (n.referenceType === "order")
        return role === "MERCHANT" ? "/merchant/orders" : role === "BUYER" ? `/orders/${id}` : null;
    if (n.referenceType === "product")
        return role === "MERCHANT" ? `/merchant/products/${id}/bids` : `/market/${id}`;
    if (n.referenceType === "farm")
        return role === "MERCHANT" ? `/merchant/farms/${id}` : null;
    if (n.referenceType === "rating" || n.referenceType === "flag")
        return "/ratings";
    if (n.referenceType === "withdrawal")
        return role === "MERCHANT" ? "/merchant/wallet" : null;
    return null;
}
export function openNotificationStream(onNotification) {
    let es = null;
    let stopped = false;
    let attempt = 0;
    let timer;
    const schedule = () => {
        if (stopped)
            return;
        attempt += 1;
        timer = setTimeout(connect, Math.min(30_000, 1000 * 2 ** Math.min(attempt, 5)));
    };
    const connect = async () => {
        if (stopped)
            return;
        try {
            const r = await apiPost("/notifications/stream-ticket");
            const ticket = isObj(r) && typeof r.ticket === "string" ? r.ticket : isObj(r) && isObj(r.data) && typeof r.data.ticket === "string" ? r.data.ticket : null;
            if (!ticket)
                throw new Error("No stream ticket");
            if (stopped)
                return;
            es = new EventSource(`${API_BASE}/notifications/stream?ticket=${encodeURIComponent(ticket)}`);
            es.onmessage = (e) => {
                attempt = 0;
                try {
                    onNotification(JSON.parse(e.data));
                }
                catch {
                    // لا نوقف باقي العملية عند فشل هذه الخطوة.
                }
            };
            es.onerror = () => {
                es?.close();
                es = null;
                schedule();
            };
        }
        catch {
            schedule();
        }
    };
    void connect();
    return () => {
        stopped = true;
        clearTimeout(timer);
        es?.close();
        es = null;
    };
}
