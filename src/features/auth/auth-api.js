import { ApiError, apiGet, apiPost, pickTokens } from "@/lib/api/api-client";
import { AUTH_STORAGE_KEY, normalizeUser, useAuthStore } from "@/stores/auth-store";
const pub = { auth: false };
export async function signIn(email, password) {
    const tokens = pickTokens(await apiPost("/auth/signin", { email, password }, pub));
    if (!tokens)
        throw new ApiError(500, "Malformed sign-in response");
    return tokens;
}
export const signUp = (b) => apiPost("/auth/signup", b, pub);
export const verifyEmail = (email, code) => apiPost("/auth/verify-email", { email, code }, pub);
export const resendVerification = (email) => apiPost("/auth/resend-verification", { email }, pub);
export const sendResetCode = (email) => apiPost("/auth/reset/send-code", { email }, pub);
export const verifyResetCode = (email, code) => apiPost("/auth/reset/verify", { email, code }, pub);
export const changePassword = (email, newPassword, resetToken) => apiPost("/auth/reset/change-password", { email, newPassword, resetToken }, pub);
export const setPassword = (newPassword) => apiPost("/auth/set-password", { newPassword });
export const logout = () => apiPost("/auth/logout");
export const logoutAll = () => apiPost("/auth/logout-all");
export async function fetchMe() {
    const res = await apiGet("/users/me");
    return normalizeUser(res.data ?? res);
}
export { safeNext, homeFor } from "./auth-navigation";
export async function navigateAfterAuth(path) {
    const token = useAuthStore.getState().accessToken;
    for (let i = 0; i < 10; i++) {
        if (token && localStorage.getItem(AUTH_STORAGE_KEY)?.includes(token))
            break;
        await new Promise((r) => setTimeout(r, 50));
    }
    window.location.href = path;
}
export async function signOut() {
    try {
        await logout();
    }
    catch {
        // لا نوقف باقي العملية عند فشل هذه الخطوة.
    }
    useAuthStore.getState().clear();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a hard reload drops every cached query and in-memory token
    window.location.href = "/";
}
