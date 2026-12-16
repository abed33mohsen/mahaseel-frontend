"use client";
import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient, } from "@tanstack/react-query";
import { ApiError, isObj } from "@/lib/api/api-core";
import { apiGet, apiMutate } from "@/lib/api/api-client";
import { normalizePage } from "@/lib/api/pagination";
import { useApiError } from "@/lib/api/use-api-error";
import { useT } from "@/lib/i18n/LocaleProvider";
import dict from "./admin.translations";
export const ADMIN_PAGE_SIZE = 20;
const ADMIN_BASE = "/api/admin";
const clean = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));
// نزيل admin الزائدة حتى لا يتكرر المسار.
const normalizePath = (path) => {
    const p = path.replace(/^\/+/, "").replace(/^admin(?=\/|$)/, "");
    return "/" + p.replace(/^\/+/, "");
};
export const adminGet = (path, params) => apiGet(normalizePath(path), clean(params ?? {}), { base: ADMIN_BASE });
export const adminMutate = (method, path, body) => apiMutate(method, normalizePath(path), body, { base: ADMIN_BASE });
// نترك Content-Type للمتصفح عند رفع الملفات.
export const adminForm = (method, path, form) => apiMutate(method, normalizePath(path), form, { base: ADMIN_BASE });
export function unwrapData(r) {
    return (isObj(r) && "data" in r && !("id" in r) ? r.data : r);
}
export function useAdminList(key, path, page, params = {}, enabled = true) {
    return useQuery({
        queryKey: ["admin", key, path, page, params],
        enabled,
        placeholderData: keepPreviousData,
        queryFn: async () => normalizePage(await adminGet(path, {
            ...params,
            page: String(page),
            limit: String(ADMIN_PAGE_SIZE),
        }), page, ADMIN_PAGE_SIZE),
    });
}
export function useAdminQuery(key, path, params = {}, enabled = true) {
    return useQuery({
        queryKey: ["admin", key, path, params],
        enabled,
        queryFn: async () => unwrapData(await adminGet(path, params)),
    });
}
export function useAdminAction() {
    const qc = useQueryClient();
    const apiError = useApiError();
    const t = useT(dict);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);
    async function run(fn) {
        setBusy(true);
        setError(null);
        try {
            await fn();
            await qc.invalidateQueries({ queryKey: ["admin"] });
            return true;
        }
        catch (e) {
            const base = apiError(e, { 400: t("rejected"), 409: t("conflict") });
            setError(e instanceof ApiError &&
                (e.status === 400 || e.status === 409) &&
                e.message
                ? `${base} (${e.message})`
                : base);
            return false;
        }
        finally {
            setBusy(false);
        }
    }
    return { run, busy, error, clearError: () => setError(null) };
}
export const dayStart = (d) => (d ? d : undefined);
export const dayEnd = (d) => (d ? d : undefined);
