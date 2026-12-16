"use client";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { API_BASE, isObj } from "@/lib/api/api-core";
import { apiPost } from "@/lib/api/api-client";
import { useAuthStore } from "@/stores/auth-store";
// كل اتصال جديد يحتاج تذكرة جديدة.
async function getTicket() {
    const r = await apiPost("/notifications/stream-ticket");
    const body = isObj(r) && isObj(r.data) ? r.data : r;
    const ticket = isObj(body) ? body.ticket : undefined;
    if (typeof ticket !== "string" || !ticket)
        throw new Error("no stream ticket");
    return ticket;
}
function payloadOf(frame) {
    let event = "message";
    const data = [];
    for (const line of frame.split("\n")) {
        if (line.startsWith("event:"))
            event = line.slice(6).trim();
        else if (line.startsWith("data:"))
            data.push(line.slice(5).trimStart());
    }
    if (event !== "message" || data.length === 0)
        return null;
    try {
        const v = JSON.parse(data.join("\n"));
        return isObj(v) ? v : null;
    }
    catch {
        return null;
    }
}
function onPayload(qc, p) {
    if (typeof p.count === "number")
        qc.setQueryData(["notifications", "count"], p.count);
    void qc.invalidateQueries({ queryKey: ["notifications", "unread"] });
    void qc.invalidateQueries({ queryKey: ["notifications", "page"] });
    if (p.referenceType === "order") {
        void qc.invalidateQueries({ queryKey: ["orders"] });
        void qc.invalidateQueries({ queryKey: ["order"] });
        void qc.invalidateQueries({ queryKey: ["merchant-orders"] });
    }
    if (p.referenceType === "withdrawal")
        void qc.invalidateQueries({ queryKey: ["wallet"] });
}
function startStream(qc) {
    const ctrl = new AbortController();
    let stopped = false;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
        let delay = 2_000;
        while (!stopped) {
            try {
                const ticket = await getTicket();
                const res = await fetch(`${API_BASE}/notifications/stream?ticket=${encodeURIComponent(ticket)}`, {
                    headers: { Accept: "text/event-stream" },
                    signal: ctrl.signal,
                });
                if (!res.ok || !res.body)
                    throw new Error(String(res.status));
                delay = 2_000;
                const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
                let buf = "";
                for (;;) {
                    const { value, done } = await reader.read();
                    if (done)
                        break;
                    buf += value.replace(/\r\n/g, "\n");
                    let i;
                    while ((i = buf.indexOf("\n\n")) >= 0) {
                        const frame = buf.slice(0, i);
                        buf = buf.slice(i + 2);
                        const p = payloadOf(frame);
                        if (p)
                            onPayload(qc, p);
                    }
                }
            }
            catch {
                if (stopped)
                    return;
            }
            await sleep(delay);
            delay = Math.min(delay * 2, 60_000);
        }
    })();
    return () => {
        stopped = true;
        ctrl.abort();
    };
}
// نستخدم اتصال إشعارات واحد حتى لو ظهرت الجرس بأكثر من مكان.
let consumers = 0;
let stopShared = null;
export function useNotificationStream() {
    const qc = useQueryClient();
    const signedIn = useAuthStore((s) => !!s.accessToken);
    useEffect(() => {
        if (!signedIn)
            return;
        consumers += 1;
        if (consumers === 1)
            stopShared = startStream(qc);
        return () => {
            consumers -= 1;
            if (consumers === 0) {
                stopShared?.();
                stopShared = null;
            }
        };
    }, [signedIn, qc]);
}
