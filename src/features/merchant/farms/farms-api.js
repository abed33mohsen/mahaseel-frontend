import { isObj } from "@/lib/api/api-core";
import {
  apiDelete,
  apiForm,
  apiGet,
  apiPost,
  apiPut,
} from "@/lib/api/api-client";
import { asList } from "@/lib/api/pagination";
const unwrap = (r) => (isObj(r) && isObj(r.data) && !("id" in r) ? r.data : r);
export const fetchFarms = async () =>
  asList(await apiGet("/farms", { limit: 50 }));
export const fetchFarm = async (id) => unwrap(await apiGet(`/farms/${id}`));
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
export const deleteFarm = (id) => apiDelete(`/farms/${id}`);
const form = (files) => {
  const f = new FormData();
  files.forEach((file) => f.append("files", file));
  return f;
};
export const uploadFarmMedia = (id, files) =>
  apiForm("PATCH", `/farms/${id}/media`, form(files));
export const uploadFarmDocuments = (id, files) =>
  apiForm("PATCH", `/farms/${id}/documents`, form(files));
export const deleteFarmMedia = (id, mediaId) =>
  apiDelete(`/farms/${id}/media/${mediaId}`);
export const deleteFarmDocument = (id, docId) =>
  apiDelete(`/farms/${id}/documents/${docId}`);
export const fetchFarmDocuments = async (id) =>
  asList(await apiGet(`/farms/${id}/documents`));
