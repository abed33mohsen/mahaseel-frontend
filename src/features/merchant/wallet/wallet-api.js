import { isObj } from "@/lib/api/api-core";
import { apiGet, apiPost } from "@/lib/api/api-client";
import { asList, normalizePage } from "@/lib/api/pagination";
export const TX_PAGE_SIZE = 10;
export const fetchWallet = async () => {
    const r = await apiGet("/wallet");
    return (isObj(r) && isObj(r.data) ? r.data : r);
};
export const fetchTransactions = async (page) => normalizePage(await apiGet("/wallet/transactions", { page, limit: TX_PAGE_SIZE }), page, TX_PAGE_SIZE);
export const fetchWithdrawals = async () => asList(await apiGet("/wallet/withdrawals"));
/** WithdrawDto: amount ≥ 1, bankAccountId (uuid), notes optional. */
export const requestWithdrawal = (b) => apiPost("/wallet/withdraw", { ...b, notes: b.notes?.trim() || undefined });
