"use client";
import { useId, useRef, useState, useSyncExternalStore } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useT } from "@/lib/i18n/LocaleProvider";
import {
  getServerSnapshot,
  getSnapshot,
  setTheme,
  subscribe,
} from "@/lib/theme/theme-store";
import { useDismiss } from "@/components/popover/use-dismiss";
import dict from "./theme-toggle.translations";
const OPTIONS = [
  { value: "light", Icon: Sun },
  { value: "system", Icon: Monitor },
  { value: "dark", Icon: Moon },
];
export default function ThemeToggle() {
  const t = useT(dict);
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [open, setOpen] = useState(false);
  const trigger = useRef(null),
    options = useRef([]);
  const id = useId();
  const wrapper = useDismiss(open, () => setOpen(false));
  const index = Math.max(
    0,
    OPTIONS.findIndex((option) => option.value === theme),
  );
  const Icon = OPTIONS[index].Icon;
  function show() {
    setOpen(true);
    requestAnimationFrame(() => options.current[index]?.focus());
  }
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  function keyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    const focused = options.current.indexOf(document.activeElement);
    const step =
      event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? OPTIONS.length - 1
          : step
            ? ((focused < 0 ? index : focused) + step + OPTIONS.length) %
              OPTIONS.length
            : null;
    if (next === null) return;
    event.preventDefault();
    options.current[next]?.focus();
    setTheme(OPTIONS[next].value);
  }
  return (
    <div
      ref={wrapper}
      className="relative shrink-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={`${t("group")}: ${t(theme)}`}
        title={t("group")}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            show();
          }
        }}
        className={`icon-btn grid size-9 place-items-center rounded-xl border ${open ? "border-grove bg-grove-soft text-grove" : "border-line bg-surface text-muted hover:border-grove hover:text-grove"}`}
      >
        <Icon className="size-4" aria-hidden="true" />
      </button>
      {open && (
        <div
          id={id}
          onKeyDown={keyDown}
          className="absolute end-0 top-full z-50 mt-3 w-44 rounded-2xl border border-line bg-surface p-2 shadow-xl shadow-black/10"
        >
          <p className="px-3 py-2 text-xs font-medium text-muted">
            {t("group")}
          </p>
          <div role="radiogroup" aria-label={t("group")}>
            {OPTIONS.map(({ value, Icon: OptionIcon }, optionIndex) => (
              <button
                key={value}
                ref={(element) => {
                  options.current[optionIndex] = element;
                }}
                type="button"
                role="radio"
                aria-checked={theme === value}
                tabIndex={theme === value ? 0 : -1}
                onClick={() => {
                  setTheme(value);
                  close();
                }}
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm transition-colors ${theme === value ? "bg-grove-soft font-bold text-grove" : "text-muted hover:bg-paper hover:text-ink"}`}
              >
                <OptionIcon className="size-4" aria-hidden="true" />
                <span>{t(value)}</span>
                {theme === value && (
                  <Check className="ms-auto size-4" aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
