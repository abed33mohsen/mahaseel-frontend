/** Accept only navigation paths that remain on this site after URL normalization. */
export function safeNext(value) {
    if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(value)) return null;
    try {
        const url = new URL(value, "https://mahaseel.invalid");
        return url.origin === "https://mahaseel.invalid" ? `${url.pathname}${url.search}${url.hash}` : null;
    } catch { return null; }
}
export const homeFor = (role) => {
    const normalized = String(role ?? "").toUpperCase();
    return normalized === "ADMIN" ? "/admin" : normalized === "MERCHANT" ? "/merchant/orders" : "/market";
};
