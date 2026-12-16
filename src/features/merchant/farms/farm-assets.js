import { isObj } from "@/lib/api/api-core";
const isDocument = (f) => String(f.kind ?? "").toLowerCase() === "document";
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
export function documentAssets(docs = []) {
    return docs
        .filter((d) => !!d.url)
        .map((d) => ({ id: d.id, url: d.url, kind: "document" }));
}
export function farmAssets(farm, kind) {
    return kind === "media" ? farmMedia(farm) : [];
}
