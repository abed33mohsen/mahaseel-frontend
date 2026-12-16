import { io } from "socket.io-client";
import { API_BASE } from "@/lib/api/api-core";
export function connectNamespace(namespace, getToken) {
    return io(`${new URL(API_BASE).origin}${namespace}`, {
        transports: ["websocket", "polling"],
        reconnectionDelayMax: 10_000,
        // نقرأ التوكن من جديد عند كل إعادة اتصال.
        auth: getToken ? (cb) => cb({ token: getToken() }) : undefined,
    });
}
