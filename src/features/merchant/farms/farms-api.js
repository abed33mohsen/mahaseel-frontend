import { isObj } from "@/lib/api/api-core";
import { apiDelete, apiForm, apiGet, apiPost, apiPut } from "@/lib/api/api-client";
import { asList } from "@/lib/api/pagination";
const unwrap = (r) => (isObj(r) && isObj(r.data) && !("id" in r) ? r.data : r);
/**
 * GET /farms returns { items, meta }. asList reads items, data, or a bare array, and one
 * level of double wrapping, so it works whether or not the response interceptor wraps it.
 * The farm picker needs the whole list, so ask for the server's maximum page (50). A
 * merchant with more than 50 farms needs a paged picker.
 */
export const fetchFarms = async () => asList(await apiGet("/farms", { limit: 50 }));
export const fetchFarm = async (id) => unwrap(await apiGet(`/farms/${id}`));
/** The server accepts latitude and longitude together, or neither. Catch the mismatch before the request. */
const assertCoords = (b) => {
    if ((b.latitude == null) !== (b.longitude == null)) {
        throw new Error("Send latitude and longitude together, or leave both out.");
    }
};
export const createFarm = async (b) => {
    assertCoords(b);
    return unwrap(await apiPost("/farms", b));
};
export const updateFarm = async (id, b) => {
    assertCoords(b);
    return unwrap(await apiPut(`/farms/${id}`, b));
};
/** Soft delete. Refused while the farm is approved, or while an open order holds one of its products. */
export const deleteFarm = (id) => apiDelete(`/farms/${id}`);
/** Photos and documents, one form field. Documents accept images or PDF. */
const form = (files) => {
    const f = new FormData();
    files.forEach((file) => f.append("files", file));
    return f;
};
export const uploadFarmMedia = (id, files) => apiForm("PATCH", `/farms/${id}/media`, form(files));
export const uploadFarmDocuments = (id, files) => apiForm("PATCH", `/farms/${id}/documents`, form(files));
export const deleteFarmMedia = (id, mediaId) => apiDelete(`/farms/${id}/media/${mediaId}`);
export const deleteFarmDocument = (id, docId) => apiDelete(`/farms/${id}/documents/${docId}`);
/**
 * The owner's documents. Each link expires after 5 minutes, so fetch the list when the
 * owner opens it, not when the farm page loads.
 */
export const fetchFarmDocuments = async (id) => asList(await apiGet(`/farms/${id}/documents`));
