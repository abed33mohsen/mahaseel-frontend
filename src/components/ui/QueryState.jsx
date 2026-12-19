"use client";
import Alert from "@/components/Alert";
import { ApiError } from "@/lib/api/api-core";
import { useT } from "@/lib/i18n/LocaleProvider";
import dict from "./query-state.translations";
export function ListSkeleton({ rows = 3, height = "h-28" }) {
  return (
    <ul
      className="animate-pulse space-y-3 motion-reduce:animate-none"
      aria-hidden="true"
    >
      {Array.from({ length: rows }, (_, i) => (
        <li
          key={i}
          className={`${height} rounded-2xl border border-line bg-surface`}
        />
      ))}
    </ul>
  );
}
export default function QueryState({ q, isEmpty, empty, skeleton, children }) {
  const t = useT(dict);
  if (q.isPending) {
    // الطلب المتوقف لا يحتاج شاشة تحميل.
    if (q.fetchStatus === "idle") return null;
    return <>{skeleton ?? <ListSkeleton />}</>;
  }
  if (q.isError) {
    return (
      <div className="max-w-lg space-y-3">
        <Alert tone="error">
          {q.error instanceof ApiError && q.error.status === 403
            ? t("forbidden")
            : t("loadError")}
        </Alert>
        <button
          type="button"
          onClick={() => q.refetch()}
          className="btn btn-line"
        >
          {t("retry")}
        </button>
      </div>
    );
  }
  if (isEmpty?.(q.data)) return <>{empty}</>;
  return <>{children(q.data)}</>;
}
