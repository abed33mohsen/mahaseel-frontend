import "server-only";
import { isObj } from "@/lib/api/api-core";
import { normalizePage } from "@/lib/api/pagination";
import { serverGet } from "@/lib/api/server-api";
import { loadCategoryTree } from "./categories";
import { PAGE_SIZE, buildParams } from "./market-query";
export async function getMarket(q) {
    const params = buildParams(q);
    params.set("limit", String(PAGE_SIZE));
    return normalizePage(await serverGet(`/market?${params}`), q.page ?? 1, PAGE_SIZE);
}
/** Never cached on our side: auction prices move. (The backend still caches detail for 10 min.) */
export async function getProduct(id) {
    const body = await serverGet(`/market/${encodeURIComponent(id)}`);
    return (isObj(body) && isObj(body.data) && !("id" in body) ? body.data : body);
}
/** Never throws — the category filter just hides if the request fails. */
export async function getCategories() {
    try {
        return await loadCategoryTree((path) => serverGet(path, { revalidate: 300 }));
    }
    catch {
        return [];
    }
}
