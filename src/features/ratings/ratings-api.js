import { isObj } from "@/lib/api/api-core";
import { apiGet, apiPatch, apiPost } from "@/lib/api/api-client";
import { normalizePage } from "@/lib/api/pagination";
export const RATINGS_PAGE_SIZE = 10;
export const createRating = (b) =>
  apiPost("/ratings", { ...b, comment: b.comment?.trim() || undefined });
export const updateRating = (id, b) =>
  apiPatch(`/ratings/${id}`, {
    score: b.score,
    comment: b.comment?.trim() ?? "",
  });
export const flagRating = (id, b) =>
  apiPost(`/ratings/${id}/flag`, {
    reason: b.reason,
    notes: b.notes?.trim() || undefined,
  });
export const fetchRatings = async (kind, page) =>
  normalizePage(
    await apiGet(kind === "received" ? "/ratings/me" : "/ratings/given", {
      page,
      limit: RATINGS_PAGE_SIZE,
    }),
    page,
    RATINGS_PAGE_SIZE,
  );
export const fetchUserRatings = async (userId, page) =>
  normalizePage(
    await apiGet(`/ratings/user/${userId}`, { page, limit: RATINGS_PAGE_SIZE }),
    page,
    RATINGS_PAGE_SIZE,
  );
export const nameOf = (u) =>
  isObj(u) && typeof u.fullName === "string" && u.fullName ? u.fullName : null;
