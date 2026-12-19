"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowUpLeft, Clock, Package, Sprout } from "lucide-react";
import Alert from "@/components/Alert";
import Money from "@/components/Money";
import PageNav from "@/components/page-nav/PageNav";
import { cld } from "@/lib/cloudinary";
import { ApiError } from "@/lib/api/api-core";
import { fmtDate } from "@/lib/format-date";
import { useLocale, useT } from "@/lib/i18n/LocaleProvider";
import { withSuspense } from "@/lib/with-suspense";
import { useRequireAuth } from "@/features/auth/use-require-auth";
import { coverOf, fmtNum, num } from "@/features/market/product-format";
import unitsDict, { unitLabel } from "@/features/market/units.translations";
import detailDict from "./order-detail.translations";
import dict from "./orders.translations";
import { fetchMyOrders } from "./orders-api";
import { orderGuidance } from "./order-status";
import StatusBadge from "./StatusBadge";

function Skeleton() {
  return (
    <ul
      className="mt-7 animate-pulse space-y-4 motion-reduce:animate-none"
      aria-hidden="true"
    >
      {[0, 1, 2].map((i) => (
        <li
          key={i}
          className="h-44 rounded-3xl border border-line bg-surface"
        />
      ))}
    </ul>
  );
}
function OrdersListBody() {
  const ready = useRequireAuth();
  const t = useT(dict),
    td = useT(detailDict),
    tu = useT(unitsDict);
  const { locale } = useLocale();
  const rawPage = Number(useSearchParams().get("page"));
  const page = Number.isFinite(rawPage)
    ? Math.max(1, Math.floor(rawPage) || 1)
    : 1;
  const q = useQuery({
    queryKey: ["orders", page],
    queryFn: () => fetchMyOrders(page),
    enabled: ready,
    placeholderData: keepPreviousData,
  });
  return (
    <div className="wrap py-7 sm:py-10 lg:py-12">
      <header className="rounded-3xl border border-line bg-surface p-5 sm:p-8">
        <span className="inline-flex items-center gap-2 text-sm font-medium text-grove">
          <Package className="size-4" aria-hidden="true" />
          {t("eyebrow")}
        </span>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">
            {t("title")}
          </h1>
          <Link href="/market" className="btn btn-line">
            {t("browse")}
            <ArrowUpLeft
              className="size-4 ltr:-scale-x-100"
              aria-hidden="true"
            />
          </Link>
        </div>
        <p className="mt-3 text-sm text-muted sm:text-base">{t("subtitle")}</p>
      </header>
      {!ready || q.isPending ? (
        <Skeleton />
      ) : q.isError ? (
        <div className="mt-7 space-y-4 rounded-3xl border border-line bg-surface p-6">
          <Alert tone="error">
            {q.error instanceof ApiError && q.error.status === 403
              ? t("buyersOnly")
              : t("loadError")}
          </Alert>
          <button
            type="button"
            disabled={q.isFetching}
            onClick={() => q.refetch()}
            className="btn btn-line"
          >
            {t("retry")}
          </button>
        </div>
      ) : q.data.items.length === 0 ? (
        <div className="mt-7 grid place-items-center rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
          <span className="grid size-20 place-items-center rounded-3xl bg-grove-soft text-grove">
            <Sprout className="size-9" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-xl font-bold">
            {page > 1 ? t("emptyPage") : t("empty")}
          </h2>
          <p className="mt-2 max-w-sm text-sm text-muted">{t("emptyHint")}</p>
          <Link
            href={page > 1 ? "/orders" : "/market"}
            className="btn btn-solid mt-6"
          >
            {page > 1 ? t("firstPage") : t("browse")}
          </Link>
        </div>
      ) : (
        <section className="mt-7" aria-busy={q.isFetching}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">{t("yourOrders")}</h2>
            <p role="status" className="text-sm text-muted">
              {q.isFetching
                ? t("refreshing")
                : t("orderCount", { n: q.data.total })}
            </p>
          </div>
          <ul className="space-y-4">
            {q.data.items.map((order) => {
              const image = order.product ? coverOf(order.product) : null;
              const guidance = orderGuidance(order);
              const actionLabel =
                guidance.action === "pay"
                  ? td("pay")
                  : guidance.action === "confirm"
                    ? td("confirmReceipt")
                    : guidance.action === "rate"
                      ? t("rateOrder")
                      : t("viewOrder");
              return (
                <li key={order.id}>
                  <Link
                    href={`/orders/${order.id}`}
                    className="group block overflow-hidden rounded-3xl border border-line bg-surface transition-[border-color,box-shadow] hover:border-grove/50 hover:shadow-md hover:shadow-grove/5"
                  >
                    <div className="flex gap-3 p-4 sm:gap-5 sm:p-5">
                      <div className="size-20 shrink-0 overflow-hidden rounded-2xl bg-grove-soft sm:size-28">
                        {image ? (
                          // eslint-disable-next-line @next/next/no-img-element -- Cloudinary provides resized product images.
                          <img
                            src={cld(image, 240)}
                            alt=""
                            loading="lazy"
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="grid size-full place-items-center text-grove/40">
                            <Sprout className="size-8" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h2 className="min-w-0 break-words text-lg font-bold group-hover:text-grove">
                            {order.product?.name ?? t("deletedProduct")}
                          </h2>
                          <StatusBadge order={order} />
                        </div>
                        <p className="mt-2 text-xs text-muted sm:text-sm">
                          <span className="figure">
                            {fmtNum(num(order.quantity) ?? 0)}
                          </span>{" "}
                          {unitLabel(tu, order.unit)}{" "}
                          <span aria-hidden="true"> · </span>
                          {t("placedOn", {
                            date: fmtDate(order.createdAt, locale),
                          })}
                        </p>
                        <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <span className="text-xs text-muted">
                            {t("total")}
                          </span>
                          <Money
                            value={num(order.finalPrice)}
                            className="text-xl font-bold text-grove"
                          />
                        </div>
                      </div>
                    </div>
                    <div
                      className={`flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5 ${guidance.action === "pay" || guidance.action === "confirm" ? "bg-grove-soft/50" : "bg-paper/50"}`}
                    >
                      <p className="flex min-w-0 flex-1 items-start gap-2 text-xs leading-relaxed text-muted sm:text-sm">
                        <Clock
                          className="mt-0.5 size-4 shrink-0 text-grove"
                          aria-hidden="true"
                        />
                        <span>{td(guidance.message)}</span>
                      </p>
                      <span className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-grove">
                        {actionLabel}
                        <ArrowUpLeft
                          className="size-4 ltr:-scale-x-100"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          <PageNav
            page={q.data.page}
            totalPages={q.data.totalPages}
            hrefFor={(n) => (n > 1 ? `/orders?page=${n}` : "/orders")}
          />
        </section>
      )}
    </div>
  );
}
export default withSuspense(OrdersListBody);
