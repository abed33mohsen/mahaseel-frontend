"use client";
import { useT } from "@/lib/i18n/LocaleProvider";
import dict from "./order-status.translations";
import { statusKey, toneOf } from "./order-status";
const DOT = {
  wait: "bg-oil",
  pay: "bg-pomegranate",
  go: "bg-grove",
  done: "bg-grove",
  stop: "bg-muted",
};
export default function StatusBadge({ order }) {
  const t = useT(dict);
  const key = statusKey(order);
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium">
      <span
        className={`size-2 rounded-full ${DOT[toneOf(key)]}`}
        aria-hidden="true"
      />
      {t(key ?? "UNKNOWN")}
    </span>
  );
}
