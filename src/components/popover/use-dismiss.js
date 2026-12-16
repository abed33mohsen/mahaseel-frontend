"use client";
import { useEffect, useRef } from "react";
export function useDismiss(open, close) {
    const ref = useRef(null);
    useEffect(() => {
        if (!open)
            return;
        const onPointer = (e) => {
            if (ref.current && !ref.current.contains(e.target))
                close();
        };
        const onKey = (e) => e.key === "Escape" && close();
        document.addEventListener("pointerdown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onPointer);
            document.removeEventListener("keydown", onKey);
        };
    }, [open, close]);
    return ref;
}
