"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, WifiOff } from "lucide-react";
import { useT } from "@/lib/i18n/LocaleProvider";
import dict from "../states.translations";

export default function MarketUnavailable() {
  const t = useT(dict);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div
      role="status"
      className="rounded-3xl border border-line bg-surface px-6 py-16 text-center"
    >
      <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-grove-soft text-grove">
        <WifiOff className="size-7" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold">{t("errorTitle")}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
        {t("errorText")}
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => router.refresh())}
        className="btn btn-solid mt-6"
      >
        <RefreshCw
          className={`size-4 ${pending ? "animate-spin motion-reduce:animate-none" : ""}`}
          aria-hidden="true"
        />
        {t("retry")}
      </button>
    </div>
  );
}
