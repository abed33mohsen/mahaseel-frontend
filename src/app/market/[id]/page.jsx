import FavoriteButton from "@/features/favorites/FavoriteButton";
import { favoriteSnapshot } from "@/features/favorites/favorites-storage";
﻿import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Gavel, MapPin, Package, ShoppingBag, Truck } from "lucide-react";
import Money from "@/components/Money";
import { ApiError } from "@/lib/api/api-core";
import { getServerLocale, getT } from "@/lib/i18n/server-locale";
import { getProduct } from "@/features/market/market-api";
import { auctionEnded, availableOf, categoryName, fmtNum, isAuction, mediaOf, num, coverOf } from "@/features/market/product-format";
import { norm } from "@/features/orders/order-status";
import ActionPanel from "@/features/market/detail/ProductActionPanel";
import AuctionBox from "@/features/market/detail/AuctionBox";
import SellerCard from "@/features/market/detail/SellerCard";
import dict from "@/features/market/detail/detail.translations";
import Gallery from "@/features/market/detail/ProductGallery";
import unitsDict, { unitLabel } from "@/features/market/units.translations";
async function load(id) {
    try {
        return await getProduct(id);
    }
    catch (e) {
        // 400 = malformed UUID, 404 = missing / sold / inactive
        if (e instanceof ApiError && (e.status === 404 || e.status === 400))
            notFound();
        throw e;
    }
}
export async function generateMetadata({ params }) {
    const [{ id }, t] = await Promise.all([params, getT(dict)]);
    try {
        const p = await getProduct(id);
        return { title: `${p.name} | ${t("brand")}`, description: p.description?.slice(0, 160) };
    }
    catch {
        return { title: t("brand") };
    }
}
export default async function ProductPage({ params }) {
    const { id } = await params;
    const [p, t, tu, locale] = await Promise.all([load(id), getT(dict), getT(unitsDict), getServerLocale()]);
    const auction = isAuction(p);
    const ended = auctionEnded(p);
    const bid = num(p.currentBid);
    const start = num(p.auctionStartPrice);
    const price = auction ? (bid ?? start) : num(p.fixedPrice);
    const priceLabel = auction ? (bid !== null ? t("currentBid") : t("startPrice")) : t("pricePerUnit", { unit: unitLabel(tu, p.unit) });
    const available = availableOf(p);
    const category = categoryName(p.category, locale);
    // Deliberately not shown: driverName / driverPhone / merchantId come back on this public endpoint too.
    const facts = [
        { k: t("quantity"), v: `${fmtNum(available)} ${unitLabel(tu, p.unit)}` },
        { k: t("farm"), v: p.farm?.name },
        { k: t("category"), v: category },
        { k: t("delivery"), v: norm(p.deliveryMethod) === "DRIVER" ? t("driverDelivery") : norm(p.deliveryMethod) === "FROM_FARM" ? t("fromFarm") : null },
    ].filter((f) => Boolean(f.v));
    const galleryMedia = mediaOf(p);
    const fallbackCover = coverOf(p);
    if (!galleryMedia.length && fallbackCover) galleryMedia.push({ id: "cover", url: fallbackCover, mediaType: "image" });
    const SaleIcon = auction ? Gavel : ShoppingBag;
    return (<div className="wrap py-6 sm:py-8 lg:py-10">
      <nav aria-label={t("navigation")} className="mb-6">
        <Link href="/market" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm text-muted transition-colors hover:border-grove hover:text-grove">
          <ArrowRight className="size-4 ltr:rotate-180" aria-hidden="true" />{t("back")}
        </Link>
      </nav>
      <header className="mb-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-on-solid ${auction ? "bg-pomegranate" : "bg-grove"}`}><SaleIcon className="size-3.5" aria-hidden="true" />{auction ? t("auction") : t("fixed")}</span>
          {category && <span className="rounded-full bg-grove-soft px-3 py-1.5 text-xs font-medium text-grove">{category}</span>}
          <div className="ms-auto"><FavoriteButton product={favoriteSnapshot(p)} /></div>
        </div>
        <h1 className="mt-4 break-words font-display text-3xl font-bold leading-snug sm:text-4xl">{p.name}</h1>
        {p.farm?.locationText && <p className="mt-3 flex items-center gap-2 text-sm text-muted"><MapPin className="size-4 shrink-0" aria-hidden="true" />{p.farm.locationText}</p>}
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)] lg:gap-8">
        <div className="min-w-0"><Gallery key={p.id} media={galleryMedia} alt={p.name} /></div>
        <aside aria-label={t("purchaseSummary")} className="min-w-0 space-y-5 lg:sticky lg:top-24 lg:row-span-2">
          {auction ? <AuctionBox key={p.id} id={p.id} merchantId={p.merchantId} unit={p.unit} available={available} startPrice={start} currentBid={bid} endAt={p.auctionEndAt ?? null} ended={ended} /> : <section className="overflow-hidden rounded-3xl border border-grove/20 bg-surface shadow-sm shadow-grove/5">
            <div className="border-b border-line bg-grove-soft/40 p-5 sm:p-6">
              <p className="text-sm text-muted">{priceLabel}</p>
              <Money value={price} className="mt-2 inline-block text-4xl font-bold text-grove sm:text-5xl" />
              <p className="mt-3 flex items-center gap-2 text-sm text-muted"><Package className="size-4 text-grove" aria-hidden="true" />{t("quantity")}: <span className="font-medium text-ink">{fmtNum(available)} {unitLabel(tu, p.unit)}</span></p>
            </div>
            <div className="p-5 sm:p-6"><ActionPanel key={p.id} id={p.id} merchantId={p.merchantId} auction={false} unit={p.unit} available={available} unitPrice={price} floor={null} /></div>
          </section>}
          <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-sm">
            <Truck className="mt-0.5 size-5 shrink-0 text-grove" aria-hidden="true" />
            <div><p className="font-bold">{t("delivery")}</p><p className="mt-1 text-muted">{norm(p.deliveryMethod) === "DRIVER" ? t("driverDelivery") : norm(p.deliveryMethod) === "FROM_FARM" ? t("fromFarm") : t("deliveryUnspecified")}</p></div>
          </div>
          <SellerCard merchantId={p.merchantId} />
        </aside>
        <div className="min-w-0 space-y-6">
          <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold"><Package className="size-5 text-grove" aria-hidden="true" />{t("details")}</h2>
            <dl className="grid gap-3 sm:grid-cols-2">{facts.map((f) => <div key={f.k} className="min-w-0 rounded-2xl bg-paper px-4 py-3"><dt className="text-xs text-muted">{f.k}</dt><dd className="mt-1 break-words text-sm font-medium">{f.v}</dd></div>)}</dl>
          </section>
          {p.description && <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6"><h2 className="mb-3 text-lg font-bold">{t("description")}</h2><p className="break-words leading-8 whitespace-pre-line text-muted">{p.description}</p></section>}
        </div>
      </div>
    </div>);
}
