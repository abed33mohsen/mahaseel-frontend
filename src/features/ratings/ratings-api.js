import { isObj } from "@/lib/api/api-core";
import { apiGet, apiPatch, apiPost } from "@/lib/api/api-client";
import { normalizePage } from "@/lib/api/pagination";
export const RATINGS_PAGE_SIZE = 10;
/** CreateRatingDto: orderId (uuid), score 1–5, comment ≤ 500 (optional). */
export const createRating = (b) => apiPost("/ratings", { ...b, comment: b.comment?.trim() || undefined });
/** UpdateRatingDto: score 1–5 and/or comment ≤ 500. Only the reviewer can edit. */
export const updateRating = (id, b) => apiPatch(`/ratings/${id}`, { score: b.score, comment: b.comment?.trim() ?? "" });
/** FlagRatingDto: reason (FlagReason), notes ≤ 300. Only the reviewed party can flag; one flag each (409). */
export const flagRating = (id, b) => apiPost(`/ratings/${id}/flag`, { reason: b.reason, notes: b.notes?.trim() || undefined });
export const fetchRatings = async (kind, page) => normalizePage(await apiGet(kind === "received" ? "/ratings/me" : "/ratings/given", { page, limit: RATINGS_PAGE_SIZE }), page, RATINGS_PAGE_SIZE);
/** `GET /ratings/user/:id` — documented as public, but the controller's JwtAuthGuard makes it login-only. */
export const fetchUserRatings = async (userId, page) => normalizePage(await apiGet(`/ratings/user/${userId}`, { page, limit: RATINGS_PAGE_SIZE }), page, RATINGS_PAGE_SIZE);
export const nameOf = (u) => (isObj(u) && typeof u.fullName === "string" && u.fullName ? u.fullName : null);
