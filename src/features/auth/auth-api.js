import { ApiError, API_BASE, apiGet, apiPost, pickTokens } from "@/lib/api/api-client";
import { AUTH_STORAGE_KEY, normalizeUser, useAuthStore } from "@/stores/auth-store";
// Request bodies follow the backend's controller. Verified against auth.controller.ts.
const pub = { auth: false };
/**
 * Starts Google sign-in. The backend redirects back to /auth/success with a one-time
 * code, never a token. See the round 2 backend changes.
 */
export const GOOGLE_URL = `${API_BASE}/auth/google`;
export async function signIn(email, password) {
    const tokens = pickTokens(await apiPost("/auth/signin", { email, password }, pub));
    if (!tokens)
        throw new ApiError(500, "Malformed sign-in response");
    return tokens;
}
/**
 * Trades the one-time code from the Google callback for tokens. Needs the backend route
 * POST /auth/google/exchange, which is part of the round 2 backend changes.
 */
export async function exchangeGoogleCode(code) {
    const tokens = pickTokens(await apiPost("/auth/google/exchange", { code }, pub));
    if (!tokens)
        throw new ApiError(500, "Malformed Google exchange response");
    return tokens;
}
export const signUp = (b) => apiPost("/auth/signup", b, pub);
export const verifyEmail = (email, code) => apiPost("/auth/verify-email", { email, code }, pub);
export const resendVerification = (email) => apiPost("/auth/resend-verification", { email }, pub);
export const sendResetCode = (email) => apiPost("/auth/reset/send-code", { email }, pub);
export const verifyResetCode = (email, code) => apiPost("/auth/reset/verify", { email, code }, pub);
export const changePassword = (email, newPassword, resetToken) => apiPost("/auth/reset/change-password", { email, newPassword, resetToken }, pub);
/**
 * Sets a password on an account that has none, such as a Google-only account. Needs a
 * signed-in session, so the access token is sent.
 */
export const setPassword = (newPassword) => apiPost("/auth/set-password", { newPassword });
/** Ends the session on this device. */
export const logout = () => apiPost("/auth/logout");
/** Ends every session on every device. */
export const logoutAll = () => apiPost("/auth/logout-all");
export async function fetchMe() {
    const res = await apiGet("/users/me");
    return normalizeUser(res.data ?? res);
}
/** Only same-site paths. Blocks `?next=https://evil.com` and `//evil.com`. */
export { safeNext, homeFor } from "./auth-navigation";
/**
 * Hard navigation after login. Confirms the persisted auth state has reached
 * localStorage before leaving, so the next page doesn't boot logged out.
 */
export async function navigateAfterAuth(path) {
    const token = useAuthStore.getState().accessToken;
    for (let i = 0; i < 10; i++) {
        if (token && localStorage.getItem(AUTH_STORAGE_KEY)?.includes(token))
            break;
        await new Promise((r) => setTimeout(r, 50));
    }
    window.location.href = path;
}
/** Best-effort server logout (blacklists the access token), then clears local state and reloads. */
export async function signOut() {
    try {
        await logout();
    }
    catch {
        // The local session is what matters.
    }
    useAuthStore.getState().clear();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a hard reload drops every cached query and in-memory token
    window.location.href = "/";
}
