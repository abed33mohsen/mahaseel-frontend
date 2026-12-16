export const DEFAULT_API_URL = "http://localhost:3000/api/v1";

export function normalizeApiUrl(value, fallback = DEFAULT_API_URL) {
    return (value?.trim() || fallback).replace(/\/+$/, "");
}

export const API_BASE = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL);
