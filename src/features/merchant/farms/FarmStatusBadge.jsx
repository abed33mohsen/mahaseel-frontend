"use client";
import Badge from "@/components/ui/Badge";
import { useT } from "@/lib/i18n/LocaleProvider";
import { norm } from "@/features/orders/order-status";
import dict from "./farms.translations";
const TONE = {
  PENDING: "wait",
  APPROVED: "go",
  REJECTED: "stop",
  SUSPENDED: "pay",
};
export default function FarmStatusBadge({ status }) {
  const t = useT(dict);
  const k = norm(status);
  return (
    <Badge tone={TONE[k] ?? "wait"}>{k in TONE ? t(k) : t("UNKNOWN")}</Badge>
  );
}
