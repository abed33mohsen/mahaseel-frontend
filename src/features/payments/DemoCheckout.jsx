"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FlaskConical, Loader2 } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api/api-client";
import { useRequireAuth } from "@/features/auth/use-require-auth";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import Money from "@/components/Money";
import Alert from "@/components/Alert";

const unwrap = (body) => body?.data ?? body;

export default function DemoCheckout({ id }) {
  const ready = useRequireAuth();
  const { locale } = useLocale();
  const ar = locale === "ar";
  const [result, setResult] = useState(null);
  const qc = useQueryClient();
  const payment = useQuery({
    queryKey: ["demo-payment", id],
    queryFn: async () => unwrap(await apiGet(`/payments/demo/${id}`)),
    enabled: ready,
    retry: false,
  });
  const settle = useMutation({
    mutationFn: async (outcome) =>
      unwrap(await apiPost(`/payments/demo/${id}`, { outcome })),
    onSuccess: (next) => {
      setResult(next.status);
      void qc.invalidateQueries({ queryKey: ["demo-payment", id] });
      void qc.invalidateQueries({ queryKey: ["order", next.orderId] });
      void qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
  const paid = payment.data?.status === "PAID" || result === "PAID";
  const payable = payment.data?.orderStatus === "AWAITING_PAYMENT" && !paid;
  return (
    <div className="wrap py-12 sm:py-20">
      <section className="mx-auto max-w-xl rounded-3xl border border-line bg-surface p-6 sm:p-9">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-grove-soft px-4 py-2 text-sm font-bold text-grove">
          <FlaskConical className="size-4" aria-hidden="true" />
          {ar
            ? "محاكاة دفع — بيئة تجريبية"
            : "Payment simulation — demo environment"}
        </div>
        <h1 className="text-2xl font-bold">
          {ar ? "جرّب نتيجة الدفع" : "Try a payment outcome"}
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          {ar
            ? "لا يتم خصم أي مبلغ أو استخدام بطاقة بنكية. هذه محاكاة لعرض المشروع، وأرصدة المحفظة الناتجة عنها تجريبية."
            : "No money is charged and no card is required. This project demonstration creates simulated wallet balances only."}
        </p>
        {!ready || payment.isPending ? (
          <p className="mt-8" role="status">
            {ar ? "جارٍ تحميل الطلب…" : "Loading order…"}
          </p>
        ) : payment.isError ? (
          <div className="mt-6">
            <Alert tone="error">
              {ar
                ? "صفحة الدفع غير متاحة لهذا الحساب، أو المحاكاة غير مفعّلة."
                : "This payment is unavailable for your account, or demo mode is disabled."}
            </Alert>
            <Link href="/orders" className="btn btn-line mt-5">
              {ar ? "طلباتي" : "My orders"}
            </Link>
          </div>
        ) : (
          <>
            <div className="my-7 rounded-2xl border border-line bg-paper p-5">
              <h2 className="font-bold">{payment.data.productName}</h2>
              <p className="mt-3 text-sm text-muted">
                {ar ? "إجمالي الطلب التجريبي" : "Simulated order total"}
              </p>
              <p className="mt-2 text-3xl font-bold">
                <Money value={payment.data.amount} />
              </p>
            </div>
            {paid && (
              <p role="status" className="mb-5 font-bold text-grove">
                {ar
                  ? "نجحت محاكاة الدفع. الطلب جاهز للتجهيز عند التاجر."
                  : "Payment simulation succeeded. The merchant can prepare your order."}
              </p>
            )}
            {(result === "FAILED" || payment.data.status === "FAILED") &&
              !paid && (
                <p role="status" className="mb-5 text-muted">
                  {ar
                    ? "حاكينا فشل الدفع. الطلب لم يُدفع، ويمكنك إعادة المحاولة."
                    : "Payment failure simulated. Your order is unpaid; you can try again."}
                </p>
              )}
            {settle.isError && (
              <Alert tone="error">
                {ar
                  ? "تعذّر تحديث النتيجة. أعد المحاولة أو راجع حالة الطلب."
                  : "Could not update the result. Try again or check your order."}
              </Alert>
            )}
            {payable && (
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={settle.isPending}
                  onClick={() => settle.mutate("success")}
                  className="btn btn-solid"
                >
                  {settle.isPending && (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  {ar ? "محاكاة نجاح الدفع" : "Simulate success"}
                </button>
                <button
                  type="button"
                  disabled={settle.isPending}
                  onClick={() => settle.mutate("failure")}
                  className="btn btn-line"
                >
                  {ar ? "محاكاة فشل الدفع" : "Simulate failure"}
                </button>
              </div>
            )}
            {!payable && !paid && (
              <p className="mb-4 text-muted">
                {ar
                  ? "الطلب لم يعد متاحًا للدفع."
                  : "This order is no longer payable."}
              </p>
            )}
            <Link
              href={`/orders/${payment.data.orderId}`}
              className="btn btn-line mt-6"
            >
              {ar ? "العودة إلى الطلب" : "Back to order"}
            </Link>
          </>
        )}
      </section>
    </div>
  );
}
