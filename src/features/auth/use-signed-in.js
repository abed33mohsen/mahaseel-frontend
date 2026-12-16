"use client";
import { useAuthStore } from "@/stores/auth-store";
export function useSignedIn() {
    return useAuthStore((s) => s.hydrated && !!s.accessToken);
}
