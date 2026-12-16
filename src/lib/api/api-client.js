import { useAuthStore } from "@/stores/auth-store";
import { API_BASE, ApiError, apiErrorFrom, isObj, readBody } from "./api-core";
export { API_BASE, ApiError };
export function pickTokens(res) {
    const candidates = [
        res,
        isObj(res) ? res.data : undefined,
        isObj(res) ? res.tokens : undefined,
    ];
    for (const c of candidates) {
        if (isObj(c) &&
            typeof c.accessToken === "string" &&
            typeof c.refreshToken === "string") {
            return { accessToken: c.accessToken, refreshToken: c.refreshToken };
        }
    }
    return null;
}
function buildUrl(path, params, base) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params ?? {}))
        if (v !== undefined && v !== null)
            qs.set(k, String(v));
    const q = qs.toString();
    return `${base.replace(/\/$/, "")}${path}${q ? `?${q}` : ""}`;
}
async function raw(method, path, body, opts) {
    const headers = { Accept: "application/json" };
    const isForm = typeof FormData !== "undefined" && body instanceof FormData; /* المتصفح يحدد Content-Type للملفات تلقائيًا. */
    if (body !== undefined && !isForm)
        headers["Content-Type"] = "application/json";
    const token = opts.auth === false ? null : useAuthStore.getState().accessToken;
    if (token)
        headers.Authorization = `Bearer ${token}`;
    let res;
    try {
        res = await fetch(buildUrl(path, opts.params, opts.base ?? API_BASE), {
            method,
            headers,
            body: body === undefined
                ? undefined
                : isForm
                    ? body
                    : JSON.stringify(body),
            signal: opts.signal,
        });
    }
    catch (e) {
        if (e instanceof DOMException && e.name === "AbortError")
            throw e;
        throw new ApiError(0, "Network error");
    }
    const data = await readBody(res);
    if (!res.ok)
        throw apiErrorFrom(res, data);
    return data;
}
// نجدّد التوكن مرة واحدة حتى لو فشلت عدة طلبات مع بعض.
let refreshing = null;
// نلغي الجلسة إذا انرفض توكن التجديد، وليس بسبب انقطاع الشبكة.
async function refresh() {
    const { refreshToken, setTokens, clear } = useAuthStore.getState();
    if (!refreshToken)
        return "invalid";
    try {
        const tokens = pickTokens(await raw("POST", "/auth/refresh", { refreshToken }, { auth: false }));
        if (!tokens) {
            clear();
            return "invalid";
        }
        setTokens(tokens);
        return "ok";
    }
    catch (e) {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
            clear();
            return "invalid";
        }
        return "transient";
    }
}
async function request(method, path, body, opts = {}) {
    try {
        return await raw(method, path, body, opts);
    }
    catch (e) {
        const canRefresh = e instanceof ApiError &&
            e.status === 401 &&
            opts.auth !== false &&
            !!useAuthStore.getState().refreshToken;
        if (!canRefresh)
            throw e;
        refreshing ??= refresh().finally(() => {
            refreshing = null;
        });
        const result = await refreshing;
        if (result === "ok")
            return raw(method, path, body, opts);
        if (result === "invalid" && typeof window !== "undefined") {
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- hard redirect clears all client state
            window.location.href = "/login";
        }
        throw e;
    }
}
export const apiGet = (path, params, opts) => request("GET", path, undefined, { ...opts, params });
export const apiPost = (path, body, opts) => request("POST", path, body ?? {}, opts);
export const apiPatch = (path, body, opts) => request("PATCH", path, body ?? {}, opts);
export const apiPut = (path, body, opts) => request("PUT", path, body ?? {}, opts);
export const apiDelete = (path, opts) => request("DELETE", path, undefined, opts);
export const apiMutate = (method, path, body, opts) => request(method, path, method === "DELETE" ? undefined : body ?? {}, opts);
export const apiForm = (method, path, form, opts) => request(method, path, form, opts);
