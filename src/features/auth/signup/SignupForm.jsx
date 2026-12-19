"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import Alert from "@/components/Alert";
import Field from "@/components/field/Field";
import { useApiError } from "@/lib/api/use-api-error";
import { useT } from "@/lib/i18n/LocaleProvider";
import { signUp } from "../auth-api";
import { MIN_PASSWORD, isEmail } from "../auth-validation";
import dict from "./signup.translations";
export default function SignupForm() {
  const t = useT(dict);
  const apiError = useApiError();
  const router = useRouter();
  const formRef = useRef(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  async function onSubmit(e) {
    e.preventDefault();
    if (busy) return;
    const next = {};
    if (form.fullName.trim().length < 2) next.fullName = t("errName");
    if (!isEmail(form.email)) next.email = t("errEmail");
    if (!/^\+?[1-9]\d{7,14}$/.test(form.phone.trim()))
      next.phone = t("errPhone");
    if (form.password.length < MIN_PASSWORD)
      next.password = t("errShort", { min: MIN_PASSWORD });
    else if (form.confirm !== form.password) next.confirm = t("errMismatch");
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    setBusy(true);
    try {
      const email = form.email.trim();
      await signUp({
        fullName: form.fullName.trim(),
        email,
        phone: form.phone.trim(),
        password: form.password,
      });
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setFormError(apiError(err, { 409: t("errExists") }));
      setBusy(false);
    }
  }
  return (
    <div>
      <h1 className="font-display text-3xl font-bold">{t("title")}</h1>
      <p className="mt-2 text-muted">{t("sub")}</p>

      {formError && (
        <div className="mt-6">
          <Alert tone="error">{formError}</Alert>
        </div>
      )}

      <form
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        className="mt-6 space-y-5"
      >
        <Field
          label={t("fullName")}
          autoComplete="name"
          value={form.fullName}
          onChange={set("fullName")}
          error={errors.fullName}
        />
        <Field
          label={t("email")}
          type="email"
          ltr
          autoComplete="email"
          value={form.email}
          onChange={set("email")}
          error={errors.email}
        />
        <Field
          label={t("phone")}
          type="tel"
          ltr
          autoComplete="tel"
          placeholder="+972591234567"
          value={form.phone}
          onChange={set("phone")}
          error={errors.phone}
          hint={t("phoneHint")}
        />
        <Field
          label={t("password")}
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          hint={t("passwordHint")}
        />
        <Field
          label={t("confirm")}
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={set("confirm")}
          error={errors.confirm}
        />
        <button
          type="submit"
          disabled={busy}
          className="btn btn-solid h-12 w-full"
        >
          {busy && (
            <Loader2
              className="size-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          )}
          {busy ? t("submitting") : t("submit")}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        {t("haveAccount")}{" "}
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-md px-1 font-medium text-grove hover:underline"
        >
          {t("login")}
        </Link>
      </p>
    </div>
  );
}
