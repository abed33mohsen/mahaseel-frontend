import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/api-client";
import { asList } from "@/lib/api/pagination";
export const fetchBankAccounts = async () => asList(await apiGet("/bank-accounts"));
export const createBankAccount = (b) => apiPost("/bank-accounts", b);
export const updateBankAccount = (id, b) => apiPatch(`/bank-accounts/${id}`, b);
export const setDefaultBankAccount = (id) => apiPatch(`/bank-accounts/${id}/default`);
export const deleteBankAccount = (id) => apiDelete(`/bank-accounts/${id}`);
