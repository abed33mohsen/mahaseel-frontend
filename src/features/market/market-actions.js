import { apiPost } from "@/lib/api/api-client";
export const placeOrder = (o) =>
  apiPost("/orders", { ...o, notes: o.notes?.trim() || undefined });
export const placeBid = (productId, amount) =>
  apiPost("/auctions/bids", { productId, amount });
