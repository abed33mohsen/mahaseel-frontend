import "server-only";
import { ApiError, apiErrorFrom, readBody } from "./api-core";
import { SERVER_API_BASE } from "./server-config";
/**
 * Public GET for server components. No auth, no token refresh.
 * `revalidate` (seconds) caches the response; omit it for always-fresh data.
 */
export async function serverGet(path, opts = {}) {
    let res;
    try {
        res = await fetch(`${SERVER_API_BASE}${path}`, {
            headers: { Accept: "application/json" },
            ...(opts.revalidate ? { next: { revalidate: opts.revalidate } } : { cache: "no-store" }),
        });
    }
    catch {
        throw new ApiError(0, "Network error");
    }
    const data = await readBody(res);
    if (!res.ok)
        throw apiErrorFrom(res, data);
    return data;
}
