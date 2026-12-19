"use client";
import { Check } from "lucide-react";
import { useT } from "@/lib/i18n/LocaleProvider";
import dict from "./order-detail.translations";
import { progress } from "./order-status";
const STEPS = ["stSent", "stAccepted", "stPaid", "stDelivered", "stDone"];
export default function OrderTracker({ order }) {
  const t = useT(dict);
  const done = progress(order);
  const current = done.indexOf(false);
  return (
    <ol
      aria-label={t("progressLabel")}
      className="grid grid-cols-1 gap-5 sm:grid-cols-5 sm:gap-3"
    >
      {STEPS.map((key, index) => {
        const state = done[index]
          ? "done"
          : index === current
            ? "current"
            : "todo";
        return (
          <li
            key={key}
            aria-current={state === "current" ? "step" : undefined}
            className="relative flex items-center gap-3 sm:flex-col sm:items-start"
          >
            {index < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute start-[1.125rem] top-10 -bottom-5 w-px sm:start-10 sm:top-[1.125rem] sm:end-0 sm:bottom-auto sm:h-px sm:w-auto ${done[index + 1] ? "bg-grove" : "bg-line"}`}
              />
            )}
            <span
              className={`relative grid size-9 shrink-0 place-items-center rounded-xl border text-sm font-bold ${state === "done" ? "border-grove bg-grove text-on-solid" : state === "current" ? "border-grove bg-grove-soft text-grove ring-4 ring-grove/10" : "border-line bg-paper text-muted"}`}
            >
              {state === "done" ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <span className="figure" aria-hidden="true">
                  {index + 1}
                </span>
              )}
            </span>
            <span
              className={`text-sm ${state === "todo" ? "text-muted" : "font-bold"}`}
            >
              {t(key)}
              <span className="sr-only">
                :{" "}
                {t(
                  state === "done"
                    ? "stepDone"
                    : state === "current"
                      ? "stepCurrent"
                      : "stepWaiting",
                )}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
