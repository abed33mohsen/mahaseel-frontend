import "server-only";
import { API_BASE, normalizeApiUrl } from "./api-config";

// Keep internal backend addresses on the server.
export const SERVER_API_BASE = normalizeApiUrl(process.env.API_BASE_URL, API_BASE);
