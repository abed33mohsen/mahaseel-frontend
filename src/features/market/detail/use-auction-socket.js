"use client";
import { useEffect, useRef, useState } from "react";
import { apiGet } from "@/lib/api/api-client";
import { connectNamespace } from "@/lib/socket";
import { useAuthStore } from "@/stores/auth-store";

/** Authenticated viewers receive shared prices; bidding remains an HTTP action. */
export function useAuctionSocket(productId, enabled, h) {
    const handlers = useRef(h);
    useEffect(() => { handlers.current = h; });
    const token = useAuthStore((s) => s.accessToken);
    const [live, setLive] = useState(false);
    useEffect(() => {
        if (!enabled || !token) return;
        let active = true;
        let refreshRequested = false;
        const socket = connectNamespace("/auctions", () => useAuthStore.getState().accessToken);
        const refreshSession = () => {
            setLive(false);
            if (refreshRequested) return;
            refreshRequested = true;
            // The existing HTTP client refreshes expired tokens or clears revoked sessions.
            void apiGet("/notifications/unread/count").catch(() => undefined);
        };
        socket.on("connect", () => {
            setLive(false);
            socket.timeout(7000).emit("join_auction", { productId }, (error, reply) => {
                if (!active || !socket.connected || error || reply?.joined !== true || reply.productId !== productId) return;
                // Restore current price after reconnecting instead of retaining missed state.
                handlers.current.onBid({ productId, currentBid: reply.currentBid });
                setLive(true);
                if (reply.closed) handlers.current.onClosed();
            });
        });
        socket.on("disconnect", () => setLive(false));
        socket.on("bid_update", (update) => {
            if (update.productId === productId) handlers.current.onBid(update);
        });
        socket.on("auction_closed", (update) => {
            if (update.productId === productId) handlers.current.onClosed();
        });
        socket.on("auth_error", refreshSession);
        socket.on("exception", () => setLive(false));
        socket.on("connect_error", (error) => {
            setLive(false);
            if (error.data?.code === "AUTH_REQUIRED") refreshSession();
        });
        return () => {
            active = false;
            socket.emit("leave_auction", { productId });
            socket.disconnect();
            setLive(false);
        };
    }, [productId, enabled, token]);
    return live;
}