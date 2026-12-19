import { isObj } from "@/lib/api/api-core";
import {
  apiDelete,
  apiForm,
  apiGet,
  apiPatch,
  apiPost,
} from "@/lib/api/api-client";
import { asList } from "@/lib/api/pagination";
const unwrap = (r) => (isObj(r) && isObj(r.data) && !("id" in r) ? r.data : r);
const HOUR_MS = 3_600_000;
const MAX_AUCTION_HOURS = 720;
export const fetchMyProducts = async () => asList(await apiGet("/products"));
export const fetchMyProduct = async (id) =>
  unwrap(await apiGet(`/products/${id}`));
export function auctionTiming(endIso, now = Date.now()) {
  const end = new Date(endIso).getTime();
  if (!Number.isFinite(end)) throw new Error("Invalid auction end time.");
  const hours = Math.max(1, Math.ceil((end - now) / HOUR_MS));
  if (hours > MAX_AUCTION_HOURS)
    throw new Error("Auctions can run for at most 30 days.");
  return {
    auctionEndAt: new Date(end).toISOString(),
    auctionDurationHours: hours,
  };
}
const withTiming = (b) =>
  b.auctionEndAt ? { ...b, ...auctionTiming(b.auctionEndAt) } : b;
export const createProduct = async (b) =>
  unwrap(await apiPost("/products", withTiming(b)));
export const updateProduct = async (id, b) => {
  const { farmId: _farm, saleMethod: _sale, ...safe } = b;
  return unwrap(await apiPatch(`/products/${id}`, withTiming(safe)));
};
export const deleteProduct = (id) => apiDelete(`/products/${id}`);
export const relistProduct = (id, quantity) =>
  apiPatch(
    `/products/${id}/relist`,
    quantity !== undefined ? { quantity } : undefined,
  );
export const uploadProductMedia = (id, files) => {
  const f = new FormData();
  files.forEach((file) => f.append("files", file));
  return apiForm("PATCH", `/products/${id}/media`, f);
};
export const deleteProductMedia = (id, mediaId) =>
  apiDelete(`/products/${id}/media/${mediaId}`);
export const uploadAuctionImage = (id, file) => {
  const f = new FormData();
  f.append("file", file);
  return apiForm("PUT", `/auctions/merchant/${id}/image`, f);
};
export const deleteAuctionImage = (id) =>
  apiDelete(`/auctions/merchant/${id}/image`);
