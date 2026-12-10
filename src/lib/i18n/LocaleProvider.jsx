"use client";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, dirFor } from "./locale";
import { makeT } from "./translate";
const LocaleContext = createContext(null);
export function LocaleProvider({ initial, children }) {
    const router = useRouter();
    const [locale, set] = useState(initial);
    const setLocale = useCallback((next) => {
        document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
        // Flip lang/dir immediately — router.refresh() alone doesn't reliably update <html>.
        document.documentElement.lang = next;
        document.documentElement.dir = dirFor(next);
        set(next);
        router.refresh();
    }, [router]);
    const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);
    return <LocaleContext value={value}>{children}</LocaleContext>;
}
export function useLocale() {
    const ctx = useContext(LocaleContext);
    if (!ctx)
        throw new Error("useLocale must be used inside <LocaleProvider>");
    return { ...ctx, dir: dirFor(ctx.locale) };
}
/** Client-component `t()` for one section's dictionary. */
export function useT(dict) {
    const { locale } = useLocale();
    return useMemo(() => makeT(dict, locale), [dict, locale]);
}
