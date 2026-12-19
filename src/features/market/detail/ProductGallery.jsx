"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff, Play } from "lucide-react";
import { cld } from "@/lib/cloudinary";
import { useT } from "@/lib/i18n/LocaleProvider";
import { isVideo } from "../product-format";
import dict from "./detail.translations";

export default function Gallery({ media, alt }) {
  const t = useT(dict);
  const [index, setIndex] = useState(0);
  const selected = Math.min(index, Math.max(0, media.length - 1));
  if (!media.length)
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-4 rounded-3xl border border-line bg-grove-soft text-grove">
        <ImageOff className="size-12 opacity-50" aria-hidden="true" />
        <p className="text-sm">{t("noPhotos")}</p>
      </div>
    );
  const current = media[selected];
  const move = (step) =>
    setIndex((selected + step + media.length) % media.length);
  return (
    <section aria-label={t("productMedia")}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-grove-soft">
        {isVideo(current) ? (
          <video
            key={current.id ?? current.url}
            src={current.url}
            controls
            preload="metadata"
            className="size-full bg-black object-contain"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- Cloudinary serves resized images.
          <img
            src={cld(current.url, 1200)}
            alt={alt}
            decoding="async"
            fetchPriority="high"
            className="size-full object-contain"
          />
        )}
        {media.length > 1 && !isVideo(current) && (
          <div className="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label={t("previousMedia")}
              className="icon-btn pointer-events-auto grid size-11 place-items-center rounded-full border border-line bg-surface/95 text-ink shadow-sm hover:bg-grove-soft"
            >
              <ChevronRight
                className="size-5 ltr:rotate-180"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label={t("nextMedia")}
              className="icon-btn pointer-events-auto grid size-11 place-items-center rounded-full border border-line bg-surface/95 text-ink shadow-sm hover:bg-grove-soft"
            >
              <ChevronLeft
                className="size-5 ltr:rotate-180"
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
        <span>{t("productMedia")}</span>
        <span aria-live="polite" className="figure">
          {selected + 1} / {media.length}
        </span>
      </div>
      {media.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto px-1 py-2">
          {media.map((item, idx) => (
            <li key={item.id ?? item.url} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={t("selectMedia", { n: idx + 1 })}
                aria-pressed={idx === selected}
                className={`block h-20 w-24 overflow-hidden rounded-2xl border-2 transition-colors ${idx === selected ? "border-grove ring-2 ring-grove/15" : "border-line opacity-60 hover:opacity-100"}`}
              >
                {isVideo(item) ? (
                  <span className="grid size-full place-items-center bg-grove-soft text-grove">
                    <Play className="size-5" aria-hidden="true" />
                  </span>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- Cloudinary serves resized thumbnails.
                  <img
                    src={cld(item.url, 200)}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
