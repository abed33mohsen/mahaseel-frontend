import "server-only";
import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "./locale";
import { makeT } from "./translate";
export async function getServerLocale() {
    const value = (await cookies()).get(LOCALE_COOKIE)?.value;
    return isLocale(value) ? value : DEFAULT_LOCALE;
}
/** Server-component `t()` for one section's dictionary. */
export async function getT(dict) {
    return makeT(dict, await getServerLocale());
}
