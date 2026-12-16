import { isObj } from "@/lib/api/api-core";
import { apiDelete, apiForm, apiGet, apiPatch } from "@/lib/api/api-client";
import { normalizeUser, useAuthStore } from "@/stores/auth-store";
const unwrap = (r) =>
  normalizeUser(isObj(r) && isObj(r.data) && !("id" in r) ? r.data : r);
// نحدّث بيانات المستخدم في الهيدر بعد تعديل الحساب.
const sync = (a) => {
  if (a?.id) useAuthStore.getState().setUser(a);
  return a;
};
export const fetchAccount = async () => sync(unwrap(await apiGet("/users/me")));
export const updateProfile = async (b) =>
  sync(unwrap(await apiPatch("/users/me", b)));
export const uploadAvatar = async (file) => {
  const f = new FormData();
  f.append("file", file);
  return sync(unwrap(await apiForm("PATCH", "/users/me/avatar", f)));
};
export const removeAvatar = async () => {
  await apiDelete("/users/me/avatar");
  return fetchAccount();
};
export const requestMerchant = () => apiPatch("/users/me/promote-to-merchant");
