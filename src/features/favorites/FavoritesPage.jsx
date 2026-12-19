"use client";
import Link from "next/link";
import { Heart, Sprout } from "lucide-react";
import Money from "@/components/Money";
import { cld } from "@/lib/cloudinary";
import { useT } from "@/lib/i18n/LocaleProvider";
import FavoriteButton from "./FavoriteButton";
import { useFavorites } from "./use-favorites";
import dict from "./favorites.translations";
export default function FavoritesPage() {
  const t = useT(dict);
  const { items, ready } = useFavorites();
  return (
    <div className="wrap py-8 lg:py-12">
      <header className="rounded-3xl border border-line bg-surface p-5 sm:p-8">
        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <Heart className="size-7 text-pomegranate" aria-hidden="true" />
          {t("title")}
        </h1>
        <p className="mt-3 text-muted">{t("subtitle")}</p>
        <p className="mt-4 text-xs text-muted">{t("local")}</p>
      </header>
      {!ready ? (
        <p role="status" className="py-12 text-center text-muted">
          {t("loading")}
        </p>
      ) : !items.length ? (
        <div className="mt-7 grid place-items-center rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
          <span className="grid size-20 place-items-center rounded-3xl bg-grove-soft text-grove">
            <Heart className="size-9" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-xl font-bold">{t("empty")}</h2>
          <p className="mt-2 text-sm text-muted">{t("emptyHint")}</p>
          <Link href="/market" className="btn btn-solid mt-6">
            {t("browse")}
          </Link>
        </div>
      ) : (
        <section className="mt-7">
          <p role="status" className="mb-3 text-sm font-medium">
            {t("count", { n: items.length })}
          </p>
          <p className="mb-6 rounded-2xl border border-line bg-surface p-4 text-xs leading-relaxed text-muted">
            {t("snapshot")}
          </p>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((product) => (
              <li key={product.id} className="relative min-w-0">
                <article className="h-full rounded-3xl border border-line bg-surface">
                  <Link
                    href={`/market/${encodeURIComponent(product.id)}`}
                    className="group flex h-full flex-col overflow-hidden rounded-3xl"
                  >
                    <div className="aspect-[4/3] overflow-hidden rounded-t-3xl bg-grove-soft">
                      {product.image ? (
                        // eslint-disable-next-line @next/next/no-img-element -- Saved public image resized through Cloudinary when supported.
                        <img
                          src={cld(product.image, 640)}
                          alt={product.name}
                          loading="lazy"
                          className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                        />
                      ) : (
                        <div className="grid size-full place-items-center text-grove/40">
                          <Sprout className="size-12" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <span className="text-xs text-muted">
                        {t(
                          product.saleMethod === "auction"
                            ? "auction"
                            : "fixed",
                        )}
                      </span>
                      <h2 className="line-clamp-2 break-words text-lg font-bold group-hover:text-grove">
                        {product.name}
                      </h2>
                      <div className="mt-auto">
                        <p className="text-xs text-muted">{t("savedPrice")}</p>
                        <Money
                          value={product.price}
                          className="text-2xl font-bold text-grove"
                        />
                      </div>
                      <span className="border-t border-line pt-3 text-sm font-medium text-grove">
                        {t("open")}
                      </span>
                    </div>
                  </Link>
                  <div className="absolute end-3 top-3">
                    <FavoriteButton product={product} compact />
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
