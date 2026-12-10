import { isObj } from "@/lib/api/api-core";
const isDocument = (f) => String(f.kind ?? "").toLowerCase() === "document";
/** Photos and videos only. A document row in the response is never shown as media. */
export function farmMedia(farm) {
    if (!farm)
        return [];
    return (farm.media ?? [])
        .filter((m) => isObj(m) && !!m.url && !isDocument(m))
        .map((m) => ({
        id: m.id,
        url: m.url,
        name: m.name ?? undefined,
        kind: (String(m.mediaType ?? "").toLowerCase() === "video" ? "video" : "image"),
    }));
}
/** Documents from GET /farms/:id/documents. Links that have no URL are left out. */
export function documentAssets(docs = []) {
    return docs
        .filter((d) => !!d.url)
        .map((d) => ({ id: d.id, url: d.url, kind: "document" }));
}
/**
 * Kept so existing imports still compile. "media" returns photos and videos. "document"
 * returns nothing: fetch documents with fetchFarmDocuments and pass them to documentAssets.
 */
export function farmAssets(farm, kind) {
    return kind === "media" ? farmMedia(farm) : [];
}
