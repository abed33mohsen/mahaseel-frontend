export { API_BASE } from "./api-config.js";
/** status 0 = the request never reached the server. */
export class ApiError extends Error {
    status;
    body;
    constructor(status, message, body) {
        super(message);
        this.status = status;
        this.body = body;
        this.name = "ApiError";
    }
}
export const isObj = (v) => typeof v === "object" && v !== null;
export async function readBody(res) {
    const text = await res.text();
    if (!text)
        return null;
    try {
        return JSON.parse(text);
    }
    catch {
        return text;
    }
}
/** Nest errors carry `message: string | string[]`. */
export function apiErrorFrom(res, data) {
    const m = isObj(data) ? data.message : null;
    return new ApiError(res.status, Array.isArray(m) ? m.join(", ") : typeof m === "string" ? m : res.statusText, data);
}
