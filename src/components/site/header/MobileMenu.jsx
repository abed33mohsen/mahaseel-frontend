"use client";
import favoritesDict from "@/features/favorites/favorites.translations";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDismiss } from "@/components/popover/use-dismiss";
import { Menu, X } from "lucide-react";
import { useT } from "@/lib/i18n/LocaleProvider";
import { useAuthStore } from "@/stores/auth-store";
import dict from "./auth-actions.translations";
import { useNavItems } from "./use-nav-items";
export default function MobileMenu({ links, openLabel, closeLabel }) {
  const t = useT(dict);
  const tf = useT(favoritesDict);
  const [open, setOpen] = useState(false);
  const hydrated = useAuthStore((s) => s.hydrated);
  const token = useAuthStore((s) => s.accessToken);
  const items = useNavItems(links);
  const pathname = usePathname();
  const close = () => setOpen(false);
  const wrapper = useDismiss(open, close);
  return (
    <div ref={wrapper} className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((v) => !v)}
        className="icon-btn grid size-9 place-items-center rounded-xl border border-line bg-surface"
      >
        {open ? (
          <X className="size-4" aria-hidden="true" />
        ) : (
          <Menu className="size-4" aria-hidden="true" />
        )}
      </button>
      {open && (
        <div
          id="mobile-nav"
          className="absolute inset-x-0 top-full border-b border-line bg-paper p-5 shadow-lg"
        >
          <nav className="flex flex-col gap-1">
            {items.map((link) => {
              const active =
                !link.href.includes("#") &&
                (pathname === link.href ||
                  pathname.startsWith(link.href + "/"));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-xl px-3 py-3 transition-colors ${active ? "bg-grove-soft font-bold text-grove" : "text-muted hover:bg-grove-soft hover:text-grove"}`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/favorites"
              onClick={close}
              aria-current={pathname === "/favorites" ? "page" : undefined}
              className={`rounded-xl px-3 py-3 ${pathname === "/favorites" ? "bg-grove-soft font-bold text-grove" : "text-muted hover:bg-grove-soft"}`}
            >
              {tf("title")}
            </Link>
            {hydrated && !token && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Link href="/login" onClick={close} className="btn btn-line">
                  {t("login")}
                </Link>
                <Link
                  href="/signup"
                  onClick={close}
                  className="btn btn-solid btn-featured"
                >
                  {t("signup")}
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}
