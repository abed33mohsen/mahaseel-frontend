"use client";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useT } from "@/lib/i18n/LocaleProvider";
import dict from "@/features/market/list/pagination.translations";
export default function PageNav({ page, totalPages, hrefFor, onPage }) {
  const t = useT(dict);
  if (totalPages <= 1) return null;
  const btn = "btn btn-line h-10 px-4";
  const go = (to, children) =>
    hrefFor ? (
      <Link href={hrefFor(to)} className={btn}>
        {children}
      </Link>
    ) : (
      <button type="button" onClick={() => onPage(to)} className={btn}>
        {children}
      </button>
    );
  return (
    <nav
      aria-label={t("pageOf", { page, total: totalPages })}
      className="mt-8 flex items-center justify-between gap-3"
    >
      {page > 1 ? (
        go(
          page - 1,
          <>
            <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
            {t("prev")}
          </>,
        )
      ) : (
        <span />
      )}
      <span className="figure text-sm text-muted">
        {t("pageOf", { page, total: totalPages })}
      </span>
      {page < totalPages ? (
        go(
          page + 1,
          <>
            {t("next")}
            <ChevronRight
              className="size-4 rtl:rotate-180"
              aria-hidden="true"
            />
          </>,
        )
      ) : (
        <span />
      )}
    </nav>
  );
}
