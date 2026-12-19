export const FAVORITES_KEY = "mahaseel-favorites-v1";
export const MAX_FAVORITES = 100;
const text = (value, max = 300) =>
  typeof value === "string" ? value.slice(0, max) : "";
const number = (value) =>
  value === null ||
  value === undefined ||
  value === "" ||
  !Number.isFinite(Number(value))
    ? null
    : Number(value);
function imageUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
export function favoriteSnapshot(product) {
  const media = Array.isArray(product.media) ? product.media : [];
  const image = media.find(
    (item) => String(item.mediaType).toLowerCase() !== "video" && item.url,
  )?.url;
  return {
    id: text(product.id, 200),
    name: text(product.name, 200),
    image: imageUrl(product.image ?? image ?? product.auctionImageUrl),
    saleMethod:
      String(product.saleMethod).toLowerCase() === "auction"
        ? "auction"
        : "fixed",
    price: number(
      product.price ??
        (String(product.saleMethod).toLowerCase() === "auction"
          ? (product.currentBid ?? product.auctionStartPrice)
          : product.fixedPrice),
    ),
    unit: text(product.unit, 30),
    quantity: number(product.quantity),
  };
}
export function parseFavorites(raw) {
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    return list
      .filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          item.id &&
          typeof item.name === "string",
      )
      .map(favoriteSnapshot)
      .filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      })
      .slice(0, MAX_FAVORITES);
  } catch {
    return [];
  }
}
export function toggleFavoriteList(list, product) {
  const snapshot = favoriteSnapshot(product);
  if (!snapshot.id || !snapshot.name) throw new Error("invalid");
  if (list.some((item) => item.id === snapshot.id))
    return list.filter((item) => item.id !== snapshot.id);
  if (list.length >= MAX_FAVORITES) throw new Error("limit");
  return [snapshot, ...list];
}
