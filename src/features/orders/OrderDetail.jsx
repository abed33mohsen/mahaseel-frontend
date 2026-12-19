"use client";
import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Clock, Loader2, PackageCheck, Sprout } from "lucide-react";
import Alert from "@/components/Alert";
import ConfirmDialog from "@/components/confirm-dialog/ConfirmDialog";
import Money from "@/components/Money";
import { ApiError } from "@/lib/api/api-core";
import { useApiError } from "@/lib/api/use-api-error";
import { cld } from "@/lib/cloudinary";
import { fmtDate } from "@/lib/format-date";
import { useLocale, useT } from "@/lib/i18n/LocaleProvider";
import { useRequireAuth } from "@/features/auth/use-require-auth";
import RateOrder from "@/features/ratings/RateOrder";
import { coverOf, fmtNum, num } from "@/features/market/product-format";
import unitsDict, { unitLabel } from "@/features/market/units.translations";
import dict from "./order-detail.translations";
import {
  cancelOrder,
  confirmReceipt,
  fetchOrder,
  startPayment,
} from "./orders-api";
import OrderTracker from "./OrderTracker";
import { isStopped, norm, orderGuidance } from "./order-status";
import StatusBadge from "./StatusBadge";
export default function OrderDetail({ id }) {
  const ready = useRequireAuth();
  const t = useT(dict);
  const tu = useT(unitsDict);
  const { locale } = useLocale();
  const apiError = useApiError();
  const qc = useQueryClient();
  const [dialog, setDialog] = useState(null);
  const [error, setError] = useState(null);
  const q = useQuery({
    queryKey: ["order", id],
    queryFn: () => fetchOrder(id),
    enabled: ready,
  });
  const afterChange = (next) => {
    if (next?.id) qc.setQueryData(["order", id], next);
    else void qc.invalidateQueries({ queryKey: ["order", id] });
    void qc.invalidateQueries({ queryKey: ["orders"] });
    setDialog(null);
    setError(null);
  };
  const onError = (e) => {
    setDialog(null);
    setError(apiError(e, { 400: t("stateChanged"), 404: t("notFound") }));
  };
  const cancel = useMutation({
    mutationFn: () => cancelOrder(id),
    onSuccess: afterChange,
    onError,
  });
  const confirm = useMutation({
    mutationFn: () => confirmReceipt(id),
    onSuccess: afterChange,
    onError,
  });
  const pay = useMutation({
    mutationFn: async () =>
      q.data?.payment?.gatewayUrl || (await startPayment(id)),
    onSuccess: (url) => window.location.assign(url),
    onError: (e) =>
      setError(apiError(e, { 400: t("stateChanged"), 500: t("payFailed") })),
  });
  const back = (
    <Link
      href="/orders"
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm text-muted transition-colors hover:border-grove hover:text-grove"
    >
      <ArrowRight className="size-4 ltr:rotate-180" aria-hidden="true" />
      {t("back")}
    </Link>
  );
  if (!ready || q.isPending) {
    return (
      <div className="wrap py-8 lg:py-12">
        {back}
        <div
          className="mt-6 animate-pulse space-y-4 motion-reduce:animate-none"
          aria-hidden="true"
        >
          <div className="h-10 w-1/2 rounded bg-line/60" />
          <div className="h-24 rounded-2xl bg-line/60" />
          <div className="h-56 rounded-2xl bg-line/60" />
        </div>
      </div>
    );
  }
  if (q.isError) {
    const missing =
      q.error instanceof ApiError &&
      (q.error.status === 404 ||
        q.error.status === 400 ||
        q.error.status === 403);
    return (
      <div className="wrap py-8 lg:py-12">
        {back}
        <div className="mt-6 max-w-lg space-y-4">
          <Alert tone="error">{missing ? t("notFound") : t("loadError")}</Alert>
          {!missing && (
            <button
              type="button"
              onClick={() => q.refetch()}
              className="btn btn-line"
            >
              {t("retry")}
            </button>
          )}
        </div>
      </div>
    );
  }
  const o = q.data;
  const status = norm(o.status);
  const delivery = norm(o.deliveryStatus);
  const img = o.product ? coverOf(o.product) : null;
  const busy = cancel.isPending || confirm.isPending || pay.isPending;
  const guidance = orderGuidance(o);
  const message = t(guidance.message);
  return (
    <div className="wrap py-8 lg:py-12">
      {back}

      <div className="mt-6 flex flex-wrap items-start justify-between gap-3 rounded-3xl border border-line bg-surface p-5 sm:p-7">
        <div className="min-w-0">
          <p className="mb-2 text-xs text-muted">
            {t("orderReference")}:{" "}
            <span className="figure" title={o.id}>
              {String(o.id).slice(-8)}
            </span>
          </p>
          <h1 className="break-words font-display text-2xl font-bold sm:text-3xl">
            {o.product?.name ?? t("deletedProduct")}
          </h1>
        </div>
        <StatusBadge order={o} />
      </div>

      {!isStopped(o) && (
        <div className="mt-6 rounded-3xl border border-line bg-surface p-5 sm:p-7">
          <h2 className="mb-6 flex items-center gap-2 text-lg font-bold">
            <PackageCheck className="size-5 text-grove" aria-hidden="true" />
            {t("progressLabel")}
          </h2>
          <OrderTracker order={o} />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <section className="min-w-0 rounded-3xl border border-line bg-surface p-5 sm:p-7">
          <h2 className="font-display text-lg font-bold">{t("summary")}</h2>
          <div className="mt-5 flex flex-col gap-4 sm:flex-row">
            <div className="size-28 shrink-0 overflow-hidden rounded-2xl bg-grove-soft">
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element -- Cloudinary already serves resized images
                <img
                  src={cld(img, 240)}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <div className="grid size-full place-items-center text-grove/40">
                  <Sprout className="size-8" aria-hidden="true" />
                </div>
              )}
            </div>
            <dl className="min-w-0 flex-1 space-y-3 rounded-2xl bg-paper p-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t("quantity")}</dt>
                <dd className="font-medium">
                  <span className="figure">{fmtNum(num(o.quantity) ?? 0)}</span>{" "}
                  {unitLabel(tu, o.unit)}
                </dd>
              </div>
              {["DRIVER", "FROM_FARM"].includes(norm(o.deliveryMethod)) && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">{t("delivery")}</dt>
                  <dd className="font-medium">
                    {norm(o.deliveryMethod) === "DRIVER"
                      ? t("driverDelivery")
                      : t("fromFarm")}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t("total")}</dt>
                <dd>
                  <Money
                    value={num(o.finalPrice)}
                    className="text-lg font-bold text-grove"
                  />
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t("placedOn")}</dt>
                <dd className="font-medium">{fmtDate(o.createdAt, locale)}</dd>
              </div>
            </dl>
          </div>
          {o.notes && (
            <p className="mt-5 break-words rounded-2xl border border-line bg-paper p-4 text-sm">
              <span className="text-muted">{t("notes")}: </span>
              {o.notes}
            </p>
          )}
          {o.productId && o.product && (
            <Link
              href={`/market/${o.productId}`}
              className="mt-4 inline-block text-sm font-medium text-grove hover:underline"
            >
              {t("viewProduct")}
            </Link>
          )}
        </section>

        <section className="min-w-0 space-y-5 self-start rounded-3xl border border-grove/20 bg-surface p-5 shadow-sm shadow-grove/5 sm:p-7 lg:sticky lg:top-24">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Clock className="size-5 text-grove" aria-hidden="true" />
            {t(
              isStopped(o) || status === "COMPLETED"
                ? "orderState"
                : "nextStep",
            )}
          </h2>
          {error && <Alert tone="error">{error}</Alert>}
          <p
            className={
              status === "REJECTED" || status === "CANCELLED"
                ? "font-medium"
                : ""
            }
          >
            {message}
          </p>
          {(status === "REJECTED" || status === "CANCELLED") &&
            o.rejectionReason && (
              <p className="rounded-lg border border-line border-s-4 border-s-pomegranate bg-paper p-3 text-sm">
                <span className="text-muted">{t("reason")}: </span>
                {o.rejectionReason}
              </p>
            )}

          {status === "AWAITING_PAYMENT" && (
            <button
              type="button"
              onClick={() => pay.mutate()}
              disabled={busy}
              className="btn btn-solid h-14 w-full rounded-2xl"
            >
              {pay.isPending && (
                <Loader2
                  className="size-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
              {pay.isPending ? t("paying") : t("pay")}
            </button>
          )}
          {status === "PENDING" && (
            <button
              type="button"
              onClick={() => setDialog("cancel")}
              disabled={busy}
              className="btn btn-line h-12 w-full"
            >
              {t("cancelOrder")}
            </button>
          )}
          {status === "COMPLETED" && (
            <div className="border-t border-line pt-4">
              <RateOrder orderId={o.id} />
            </div>
          )}
          {status === "ACCEPTED" && delivery === "DELIVERED" && (
            <button
              type="button"
              onClick={() => setDialog("confirm")}
              disabled={busy}
              className="btn btn-solid h-14 w-full rounded-2xl"
            >
              {t("confirmReceipt")}
            </button>
          )}
        </section>
      </div>

      <ConfirmDialog
        danger
        open={dialog === "cancel"}
        title={t("cancelTitle")}
        body={t("cancelBody")}
        confirmLabel={t("cancelYes")}
        cancelLabel={t("keep")}
        busy={cancel.isPending}
        onConfirm={() => cancel.mutate()}
        onClose={() => !busy && setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === "confirm"}
        title={t("confirmTitle")}
        body={t("confirmBody")}
        confirmLabel={t("confirmYes")}
        cancelLabel={t("keep")}
        busy={confirm.isPending}
        onConfirm={() => confirm.mutate()}
        onClose={() => !busy && setDialog(null)}
      />
    </div>
  );
}
