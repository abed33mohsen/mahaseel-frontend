"use client";
import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
export function useMarketNav() {
    const router = useRouter();
    const pathname = usePathname();
    return useCallback((patch) => {
        const next = new URLSearchParams(window.location.search);
        for (const [k, v] of Object.entries(patch)) {
            if (v)
                next.set(k, v);
            else
                next.delete(k);
        }
        next.delete("page");
        const qs = next.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }, [router, pathname]);
}
