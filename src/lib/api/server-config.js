import "server-only";
import { API_BASE, normalizeApiUrl } from "./api-config";

// عنوان الباك الداخلي يبقى على السيرفر.
export const SERVER_API_BASE = normalizeApiUrl(
  process.env.API_BASE_URL,
  API_BASE,
);
