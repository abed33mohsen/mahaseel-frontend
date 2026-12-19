"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Loader2,
  Package,
  Play,
  Trash2,
} from "lucide-react";
import Alert from "@/components/Alert";
import Field from "@/components/field/Field";
import { SelectField, TextAreaField } from "@/components/field/Fields";
import Money from "@/components/Money";
import { apiGet } from "@/lib/api/api-client";
import { useApiError } from "@/lib/api/use-api-error";
import { useLocale, useT } from "@/lib/i18n/LocaleProvider";
import { useAuthStore } from "@/stores/auth-store";
import { loadCategoryTree } from "@/features/market/categories";
import { flattenCategories } from "@/features/market/product-format";
import { UNITS } from "@/features/market/market-constants";
import { norm } from "@/features/orders/order-status";
import unitsDict, { unitLabel } from "@/features/market/units.translations";
import { fetchFarms } from "../farms/farms-api";
import { createProduct, uploadProductMedia } from "./products-api";
import {
  INITIAL_PRODUCT,
  MAX_MEDIA_BYTES,
  MAX_PRODUCT_MEDIA,
  PRODUCT_DRAFT_VERSION,
  PRODUCT_STEP_FIELDS,
  buildProductPayload,
  firstInvalidProductStep,
  parseProductDraft,
  productDraftKey,
  validateProduct,
} from "./product-draft";
import dict from "./product-form.translations";

export default function ProductWizard() {
  const userId = useAuthStore((s) => s.user?.id);
  return userId ? (
    <Wizard key={userId} userId={userId} />
  ) : (
    <div className="h-16 animate-pulse rounded-2xl bg-line/50" />
  );
}

function Wizard({ userId }) {
  const t = useT(dict),
    tu = useT(unitsDict);
  const { locale } = useLocale();
  const router = useRouter(),
    qc = useQueryClient(),
    apiError = useApiError();
  const storageKey = productDraftKey(userId);
  const [restored] = useState(() => {
    try {
      return parseProductDraft(localStorage.getItem(storageKey));
    } catch {
      return null;
    }
  });
  const [values, setValues] = useState(
    restored?.values ?? { ...INITIAL_PRODUCT },
  );
  const [step, setStep] = useState(restored?.step ?? 0);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [draftStatus, setDraftStatus] = useState(
    restored ? "draftRestored" : "draftHint",
  );
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [recoveryId, setRecoveryId] = useState(null);
  const completed = useRef(false),
    previewUrls = useRef(new Set()),
    heading = useRef(null),
    submitting = useRef(false);
  const farms = useQuery({ queryKey: ["farms"], queryFn: fetchFarms });
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      loadCategoryTree((path) => apiGet(path, undefined, { auth: false })),
    staleTime: 300000,
  });
  const approved = (farms.data ?? []).filter(
    (farm) => norm(farm.status) === "APPROVED",
  );
  const categoryOptions = flattenCategories(categories.data ?? [], locale);
  const auction = values.saleMethod === "auction";
  const titles = [
    t("stepInfo"),
    t("stepSale"),
    t("stepMedia"),
    t("stepReview"),
  ];

  useEffect(() => {
    const save = () => {
      if (completed.current) return;
      if (
        !values.name &&
        !values.farmId &&
        !values.description &&
        !values.price &&
        !values.quantity &&
        !files.length
      )
        return;
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ version: PRODUCT_DRAFT_VERSION, values, step }),
        );
      } catch {
        return false;
      }
      return true;
    };
    const timer = setTimeout(() => {
      const result = save();
      if (result !== undefined)
        setDraftStatus(result ? "draftSaved" : "draftUnavailable");
    }, 400);
    window.addEventListener("beforeunload", save);
    return () => {
      clearTimeout(timer);
      save();
      window.removeEventListener("beforeunload", save);
    };
  }, [values, step, storageKey, files.length]);
  useEffect(
    () => () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );

  const set = (key) => (event) => {
    setValues((previous) => ({ ...previous, [key]: event.target.value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };
  function go(next) {
    setStep(next);
    setError(null);
    requestAnimationFrame(() => heading.current?.focus());
  }
  function advance() {
    const all = validateProduct(
      values,
      approved.map((farm) => farm.id),
    );
    const relevant = Object.fromEntries(
      PRODUCT_STEP_FIELDS[step]
        .filter((key) => all[key])
        .map((key) => [key, all[key]]),
    );
    setErrors(relevant);
    if (Object.keys(relevant).length) return;
    go(step + 1);
  }
  function chooseMedia(event) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (
      files.length + selected.length > MAX_PRODUCT_MEDIA ||
      selected.some(
        (file) =>
          !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
          file.size > MAX_MEDIA_BYTES,
      )
    )
      return setError(t("mediaInvalid"));
    const added = selected.map((file) => {
      const url = URL.createObjectURL(file);
      previewUrls.current.add(url);
      return { file, url };
    });
    setFiles((previous) => [...previous, ...added]);
    setError(null);
  }
  function removeMedia(url) {
    URL.revokeObjectURL(url);
    previewUrls.current.delete(url);
    setFiles((previous) => previous.filter((item) => item.url !== url));
  }
  function moveMedia(index, delta) {
    setFiles((previous) => {
      const next = [...previous];
      const target = index + delta;
      if (target < 0 || target >= next.length) return previous;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }
  async function publish(event) {
    event.preventDefault();
    if (busy || submitting.current || completed.current) return;
    if (step < 3) return advance();
    const all = validateProduct(
      values,
      approved.map((farm) => farm.id),
    );
    setErrors(all);
    const invalidStep = firstInvalidProductStep(all);
    if (invalidStep >= 0) return go(invalidStep);
    submitting.current = true;
    setBusy(true);
    setError(null);
    let created;
    try {
      created = await createProduct(buildProductPayload(values));
      completed.current = true;
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // لا نوقف باقي العملية عند فشل هذه الخطوة.
      }
      void qc.invalidateQueries({ queryKey: ["merchant-products"] });
      if (files.length && created?.id)
        await uploadProductMedia(
          created.id,
          files.map((item) => item.file),
        );
      if (!created?.id && files.length) {
        setRecoveryId("list");
        setError(t("mediaUploadFailed"));
        return;
      }
      router.replace(
        created?.id
          ? `/merchant/products/${created.id}?created=1`
          : "/merchant/products",
      );
    } catch (cause) {
      if (completed.current) {
        setRecoveryId(created?.id ?? "list");
        setError(t("mediaUploadFailed"));
      } else setError(apiError(cause, { 400: t("farmNotApproved") }));
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }
  const fieldError = (key) => (errors[key] ? t(errors[key]) : undefined);
  if (farms.isPending)
    return (
      <div
        role="status"
        className="max-w-3xl rounded-3xl border border-line bg-surface p-8"
      >
        {t("loadingFarms")}
      </div>
    );
  if (farms.isError)
    return (
      <div className="space-y-4">
        <Alert tone="error">{t("farmsFailed")}</Alert>
        <button
          type="button"
          className="btn btn-line"
          onClick={() => farms.refetch()}
        >
          {t("retry")}
        </button>
      </div>
    );
  if (!approved.length)
    return (
      <div className="max-w-lg space-y-4">
        <Alert tone="error">{t("noFarms")}</Alert>
        <Link href="/merchant/farms" className="btn btn-solid">
          {t("addFarm")}
        </Link>
      </div>
    );
  return (
    <form
      onSubmit={publish}
      noValidate
      aria-busy={busy}
      className="max-w-3xl space-y-5"
    >
      <div className="rounded-3xl border border-line bg-surface p-4 sm:p-6">
        <ol aria-label={t("wizardSteps")} className="grid grid-cols-4 gap-2">
          {titles.map((title, index) => (
            <li
              key={title}
              aria-current={index === step ? "step" : undefined}
              className="min-w-0"
            >
              <div
                className={`mb-2 h-1 rounded-full ${index <= step ? "bg-grove" : "bg-line"}`}
              />
              <span
                className={`flex flex-wrap items-center gap-1.5 text-xs sm:text-sm ${index === step ? "font-bold text-grove" : "text-muted"}`}
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-grove-soft text-grove">
                  {index < step ? (
                    <Check className="size-3.5" aria-hidden="true" />
                  ) : (
                    index + 1
                  )}
                </span>
                {title}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <p role="status" className="px-1 text-xs text-muted">
        {t(draftStatus)}
      </p>
      {error && <Alert tone="error">{error}</Alert>}
      {recoveryId && (
        <Link
          href={
            recoveryId === "list"
              ? "/merchant/products"
              : `/merchant/products/${recoveryId}?created=1`
          }
          className="btn btn-solid"
        >
          {t("finishMedia")}
        </Link>
      )}
      <fieldset
        disabled={busy || !!recoveryId}
        className="min-w-0 rounded-3xl border border-line bg-surface p-5 disabled:opacity-70 sm:p-7"
      >
        <h2
          ref={heading}
          tabIndex={-1}
          className="mb-6 text-xl font-bold outline-none"
        >
          {titles[step]}
        </h2>
        {step === 0 && (
          <div className="space-y-5">
            <SelectField
              label={t("farm")}
              value={values.farmId}
              onChange={set("farmId")}
              error={fieldError("farmId")}
            >
              <option value="">{t("chooseFarm")}</option>
              {approved.map((farm) => (
                <option key={farm.id} value={farm.id}>
                  {farm.displayName || farm.name}
                </option>
              ))}
            </SelectField>
            <Field
              label={t("name")}
              value={values.name}
              onChange={set("name")}
              error={fieldError("name")}
              maxLength={200}
            />
            <SelectField
              label={t("category")}
              value={values.categoryId}
              onChange={set("categoryId")}
            >
              <option value="">{t("noCategory")}</option>
              {categoryOptions.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </SelectField>
            {categories.isError && (
              <p className="text-xs text-muted">{t("categoriesFailed")}</p>
            )}
            <TextAreaField
              label={t("description")}
              value={values.description}
              onChange={set("description")}
              rows={4}
            />
          </div>
        )}
        {step === 1 && (
          <div className="space-y-5">
            <fieldset>
              <legend className="mb-2 text-sm font-medium">
                {t("saleMethod")}
              </legend>
              <div className="grid grid-cols-2 gap-3">
                {["fixed", "auction"].map((method) => (
                  <label
                    key={method}
                    className={`cursor-pointer rounded-2xl border p-4 text-sm focus-within:ring-2 focus-within:ring-grove ${values.saleMethod === method ? "border-grove bg-grove-soft text-grove" : "border-line"}`}
                  >
                    <input
                      type="radio"
                      name="saleMethod"
                      value={method}
                      checked={values.saleMethod === method}
                      onChange={set("saleMethod")}
                      className="me-2 accent-[var(--grove)]"
                    />
                    {t(method)}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label={t("quantity")}
                type="number"
                inputMode="decimal"
                step="any"
                min={0}
                ltr
                value={values.quantity}
                onChange={set("quantity")}
                error={fieldError("quantity")}
              />
              <SelectField
                label={t("unit")}
                value={values.unit}
                onChange={set("unit")}
              >
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unitLabel(tu, unit)}
                  </option>
                ))}
              </SelectField>
            </div>
            <Field
              label={auction ? t("startPrice") : t("fixedPrice")}
              type="number"
              inputMode="decimal"
              step="any"
              min={0}
              ltr
              value={values.price}
              onChange={set("price")}
              error={fieldError("price")}
            />
            {auction && (
              <Field
                label={t("duration")}
                type="number"
                min={1}
                max={720}
                value={values.duration}
                onChange={set("duration")}
                error={fieldError("duration")}
                hint={t("durationHint")}
              />
            )}
          </div>
        )}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <label className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border border-dashed border-grove/40 bg-grove-soft/30 p-7 text-center focus-within:ring-2 focus-within:ring-grove">
                <ImagePlus className="size-8 text-grove" aria-hidden="true" />
                <span className="font-medium">{t("chooseMedia")}</span>
                <span className="text-xs text-muted">{t("mediaHint")}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={chooseMedia}
                  className="sr-only"
                />
              </label>
              <p className="mt-2 text-xs text-muted">{t("mediaDraftHint")}</p>
            </div>
            {files.length > 0 && (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {files.map((item, index) => (
                  <li
                    key={item.url}
                    className="relative overflow-hidden rounded-2xl border border-line bg-paper"
                  >
                    {item.file.type.startsWith("image/") ? (
                      // eslint-disable-next-line @next/next/no-img-element -- Local object URL preview, never uploaded before publishing.
                      <img
                        src={item.url}
                        alt={item.file.name}
                        className="aspect-square w-full object-cover"
                      />
                    ) : (
                      <div className="grid aspect-square place-items-center text-grove">
                        <Play className="size-8" aria-hidden="true" />
                      </div>
                    )}
                    <p className="truncate px-3 py-2 text-xs">
                      {index + 1}. {item.file.name}
                    </p>
                    <div className="flex justify-between gap-2 px-2 pb-2">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveMedia(index, -1)}
                        aria-label={t("earlierMedia", { name: item.file.name })}
                        className="icon-btn grid size-9 place-items-center rounded-xl border border-line bg-surface disabled:opacity-30"
                      >
                        <ArrowRight
                          className="size-4 ltr:rotate-180"
                          aria-hidden="true"
                        />
                      </button>
                      <button
                        type="button"
                        disabled={index === files.length - 1}
                        onClick={() => moveMedia(index, 1)}
                        aria-label={t("laterMedia", { name: item.file.name })}
                        className="icon-btn grid size-9 place-items-center rounded-xl border border-line bg-surface disabled:opacity-30"
                      >
                        <ArrowLeft
                          className="size-4 ltr:rotate-180"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={t("removeMedia", { name: item.file.name })}
                      onClick={() => removeMedia(item.url)}
                      className="icon-btn absolute end-2 top-2 grid size-9 place-items-center rounded-full border border-line bg-surface text-pomegranate"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <SelectField
              label={t("delivery")}
              value={values.deliveryMethod}
              onChange={set("deliveryMethod")}
            >
              <option value="from_farm">{t("fromFarm")}</option>
              <option value="driver">{t("driver")}</option>
            </SelectField>
            {values.deliveryMethod === "driver" && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label={t("driverName")}
                  value={values.driverName}
                  onChange={set("driverName")}
                />
                <Field
                  label={t("driverPhone")}
                  type="tel"
                  ltr
                  value={values.driverPhone}
                  onChange={set("driverPhone")}
                />
              </div>
            )}
          </div>
        )}
        {step === 3 && (
          <div className="space-y-6">
            <p className="text-sm text-muted">{t("reviewHint")}</p>
            <div className="overflow-hidden rounded-3xl border border-line sm:max-w-sm">
              {files.find((item) => item.file.type.startsWith("image/")) ? (
                // eslint-disable-next-line @next/next/no-img-element -- Local file preview.
                <img
                  src={
                    files.find((item) => item.file.type.startsWith("image/"))
                      .url
                  }
                  alt={values.name}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="grid aspect-[4/3] place-items-center bg-grove-soft text-grove">
                  <Package className="size-12" aria-hidden="true" />
                </div>
              )}
              <div className="space-y-3 p-5">
                <span className="rounded-full bg-grove-soft px-3 py-1 text-xs text-grove">
                  {t(auction ? "auction" : "fixed")}
                </span>
                <h3 className="break-words text-xl font-bold">{values.name}</h3>
                <p className="text-sm text-muted">
                  {values.quantity} {unitLabel(tu, values.unit)}
                </p>
                <Money
                  value={Number(values.price)}
                  className="text-3xl font-bold text-grove"
                />
                <p className="text-xs text-muted">
                  {t(auction ? "startPrice" : "fixedPrice")}
                </p>
              </div>
            </div>
            <dl className="grid gap-3 rounded-2xl bg-paper p-4 text-sm sm:grid-cols-2">
              {[
                [
                  t("farm"),
                  approved.find((farm) => farm.id === values.farmId)
                    ?.displayName ||
                    approved.find((farm) => farm.id === values.farmId)?.name,
                ],
                [
                  t("delivery"),
                  t(values.deliveryMethod === "driver" ? "driver" : "fromFarm"),
                ],
                [
                  t("category"),
                  categoryOptions.find(
                    (category) => category.id === values.categoryId,
                  )?.label || t("noCategory"),
                ],
                [t("selectedMedia"), files.length],
                ...(auction ? [[t("duration"), values.duration]] : []),
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="mt-1 break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {values.description && (
              <p className="break-words whitespace-pre-line text-sm text-muted">
                {values.description}
              </p>
            )}
          </div>
        )}
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={step === 0 || busy || !!recoveryId}
          onClick={() => go(step - 1)}
          className="btn btn-line"
        >
          <ArrowRight className="size-4 ltr:rotate-180" aria-hidden="true" />
          {t("previousStep")}
        </button>
        <button
          type="submit"
          disabled={busy || !!recoveryId}
          className="btn btn-solid h-12 rounded-2xl px-7"
        >
          {busy ? (
            <Loader2
              className="size-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : null}
          {busy ? t("saving") : step === 3 ? t("create") : t("nextStep")}
          {!busy && step < 3 && (
            <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
          )}
        </button>
      </div>
    </form>
  );
}
