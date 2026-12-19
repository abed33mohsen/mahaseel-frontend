import Link from "next/link";
import {
  ArrowUpLeft,
  Clock,
  Gavel,
  MapPin,
  ShoppingBag,
  Sprout,
  Package,
} from "lucide-react";
import FavoriteButton from "@/features/favorites/FavoriteButton";
import { favoriteSnapshot } from "@/features/favorites/favorites-storage";
import Countdown from "@/components/countdown/Countdown";
import Money from "@/components/Money";
import { cld } from "@/lib/cloudinary";
import { getServerLocale, getT } from "@/lib/i18n/server-locale";
import {
  categoryName,
  coverOf,
  fmtNum,
  isAuction,
  num,
} from "../product-format";
import unitsDict, { unitLabel } from "../units.translations";
import dict from "./card.translations";
import styles from "./product-card.module.css";

export default async function ProductCard({ product: p, index = 0 }) {
  const [t, tu, locale] = await Promise.all([
    getT(dict),
    getT(unitsDict),
    getServerLocale(),
  ]);
  const img = coverOf(p),
    auction = isAuction(p),
    bid = num(p.currentBid);
  const priceLabel = auction
    ? bid !== null
      ? t("currentBid")
      : t("startPrice")
    : t("pricePerUnit", { unit: unitLabel(tu, p.unit) });
  const price = auction ? (bid ?? num(p.auctionStartPrice)) : num(p.fixedPrice);
  const category = categoryName(p.category, locale),
    place = p.farm?.locationText;
  const SaleIcon = auction ? Gavel : ShoppingBag;
  return (
    <article
      className={styles.card}
      data-product-card
      style={{ "--card-delay": `${Math.min(index, 5) * 80}ms` }}
    >
      <Link href={`/market/${p.id}`} className={styles.link}>
        <div className={styles.imageWrap}>
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element -- local and CDN image URLs are already prepared by the storage layer.
            <img
              src={cld(img, 640)}
              alt={p.name}
              loading="lazy"
              decoding="async"
              className={styles.image}
            />
          ) : (
            <div className="grid size-full place-items-center text-grove/40">
              <Sprout className="size-14" aria-hidden="true" />
            </div>
          )}
          <span className={styles.saleBadge} data-auction={auction}>
            <SaleIcon className="size-3.5" aria-hidden="true" />
            {auction ? t("auction") : t("fixed")}
          </span>
          <span className={styles.stock}>
            <Package className="size-3" aria-hidden="true" />
            <span className="sr-only">{t("quantity")}: </span>
            <span className="figure">
              {fmtNum(num(p.availableQuantity) ?? num(p.quantity) ?? 0)}
            </span>{" "}
            {unitLabel(tu, p.unit)}
          </span>
        </div>
        <div className={styles.body}>
          <div className="mb-3 flex min-h-5 items-center gap-2 text-xs text-muted">
            {category && (
              <span className="truncate rounded-md bg-grove-soft px-2 py-1 font-medium text-grove">
                {category}
              </span>
            )}
            {place && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{place}</span>
              </span>
            )}
          </div>
          <h3 className={styles.name}>{p.name}</h3>
          <div className={styles.priceRow}>
            <div>
              <p className="text-xs text-muted">{priceLabel}</p>
              <Money
                value={price}
                className={`mt-1 inline-block text-2xl font-bold ${auction ? "text-pomegranate" : "text-grove"}`}
              />
            </div>
            <span className={styles.action} aria-hidden="true">
              <ArrowUpLeft className="size-5 ltr:-scale-x-100" />
            </span>
          </div>
          {auction && p.auctionEndAt && (
            <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-pomegranate/10 px-3 py-2 text-xs text-pomegranate">
              <Clock className="size-3.5" aria-hidden="true" />
              <span>{t("remaining")}</span>
              <Countdown endAt={p.auctionEndAt} />
            </div>
          )}
          <div className={styles.details}>
            <span>{t("details")}</span>
            <span className={styles.detailLine} aria-hidden="true" />
          </div>
        </div>
      </Link>
      <div className={styles.favorite}>
        <FavoriteButton product={favoriteSnapshot(p)} compact />
      </div>
    </article>
  );
}
