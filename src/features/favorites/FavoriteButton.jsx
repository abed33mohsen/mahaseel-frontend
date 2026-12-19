"use client";
import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useT } from "@/lib/i18n/LocaleProvider";
import { toggleFavorite, useFavorites } from "./use-favorites";
import dict from "./favorites.translations";
export default function FavoriteButton({ product, compact = false }) {
  const t = useT(dict);
  const { items, ready } = useFavorites();
  const saved = items.some((item) => item.id === product.id);
  const [message, setMessage] = useState(null);
  const [failed, setFailed] = useState(false);
  function toggle() {
    try {
      toggleFavorite(product);
      setFailed(false);
      setMessage(t(saved ? "removed" : "added"));
    } catch (error) {
      setFailed(true);
      setMessage(t(error.message === "limit" ? "limit" : "failed"));
    }
  }
  return (
    <div className="relative inline-flex flex-col items-start">
      <button
        type="button"
        disabled={!ready}
        onClick={toggle}
        aria-pressed={saved}
        aria-label={t(saved ? "remove" : "add", { name: product.name })}
        title={t(saved ? "remove" : "add", { name: product.name })}
        className={`${compact ? "icon-btn grid size-10 place-items-center rounded-full shadow-sm" : "btn btn-line gap-2 rounded-xl"} border border-line bg-surface ${saved ? "text-pomegranate" : "text-muted hover:text-pomegranate"}`}
      >
        <Heart
          className={`size-5 transition-transform duration-300 motion-reduce:transition-none ${saved ? "fill-current" : ""}`}
          aria-hidden="true"
        />
        {!compact && t("title")}
      </button>
      <span
        role={failed ? "alert" : "status"}
        className={
          failed
            ? "absolute end-0 top-full z-20 mt-2 w-52 rounded-xl border border-line bg-surface p-3 text-xs text-pomegranate shadow-lg"
            : "sr-only"
        }
      >
        {message}
      </span>
    </div>
  );
}
export function FavoritesLink() {
  const t = useT(dict);
  const { items } = useFavorites();
  return (
    <Link
      href="/favorites"
      aria-label={t("title")}
      title={t("title")}
      className="icon-btn relative hidden size-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-muted hover:border-grove hover:text-grove sm:inline-flex"
    >
      <Heart className="size-4" aria-hidden="true" />
      {items.length > 0 && (
        <span
          aria-hidden="true"
          className="absolute -end-1 -top-1 grid min-w-4 place-items-center rounded-full bg-grove px-1 text-[10px] leading-4 text-on-solid"
        >
          {items.length}
        </span>
      )}
    </Link>
  );
}
