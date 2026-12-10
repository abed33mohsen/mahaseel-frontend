import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Gavel, LayoutGrid, ShoppingBag, SlidersHorizontal, Sprout } from "lucide-react";
import { getServerLocale, getT } from "@/lib/i18n/server-locale";
import { ApiError } from "@/lib/api/api-core";
import { SALE_METHOD } from "@/lib/enums";
import { getCategories, getMarket } from "@/features/market/market-api";
import { flattenCategories } from "@/features/market/product-format";
import { buildParams, hasFilters, marketHref, parseQuery } from "@/features/market/market-query";
import ActiveFilters from "@/features/market/filters/ActiveFilters";
import FiltersDrawer from "@/features/market/filters/FiltersDrawer";
import FiltersPanel from "@/features/market/filters/FiltersForm";
import SearchBar from "@/features/market/filters/SearchBar";
import GridSkeleton from "@/features/market/list/ProductGridSkeleton";
import dict from "@/features/market/list/market.translations";
import Pagination from "@/features/market/list/Pagination";
import ProductCard from "@/features/market/list/ProductCard";
import MarketUnavailable from "@/features/market/list/MarketUnavailable";

export async function generateMetadata() {
    const t = await getT(dict);
    return { title: t("metaTitle"), description: t("metaDescription") };
}

const chipClass = (active) => `interactive-chip shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${active ? "border-grove bg-grove-soft font-medium text-grove" : "border-line bg-surface text-muted hover:border-grove hover:text-grove"}`;

export default async function MarketPage({ searchParams }) {
    const query = parseQuery(await searchParams);
    const [t, locale, tree] = await Promise.all([getT(dict), getServerLocale(), getCategories()]);
    const categories = flattenCategories(tree, locale);
    const methods = [
        { value: undefined, label: t("allProducts"), Icon: LayoutGrid },
        { value: SALE_METHOD.FIXED, label: t("fixedProducts"), Icon: ShoppingBag },
        { value: SALE_METHOD.AUCTION, label: t("auctions"), Icon: Gavel },
    ];
    return (<div className="wrap py-6 sm:py-10 lg:py-12">
      <header className="relative overflow-hidden rounded-3xl border border-line bg-surface p-5 sm:p-8 lg:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute -end-20 -top-24 size-80 rounded-full bg-grove-soft/70 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 text-sm font-medium text-grove"><Sprout className="size-4" aria-hidden="true" />{t("eyebrow")}</span>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl lg:text-5xl">{t("title")}</h1>
          <p className="mt-3 max-w-xl text-sm text-muted sm:text-base">{t("subtitle")}</p>
          <div className="mt-7 flex min-w-0 items-center gap-2 sm:gap-3"><SearchBar /><FiltersDrawer categories={categories} /></div>
          {categories.length > 0 && <nav aria-label={t("browseCategories")} className="mt-5 flex gap-2 overflow-x-auto pb-2">
            <Link href={marketHref({ ...query, categoryId: undefined })} aria-current={!query.categoryId ? "page" : undefined} className={chipClass(!query.categoryId)}>{t("allCategories")}</Link>
            {categories.slice(0, 8).map((category) => <Link key={category.id} href={marketHref({ ...query, categoryId: category.id })} aria-current={query.categoryId === category.id ? "page" : undefined} className={chipClass(query.categoryId === category.id)}>{category.label.replace(/^(— )+/, "")}</Link>)}
          </nav>}
        </div>
      </header>
      <nav aria-label={t("saleMethod")} className="mt-7 flex gap-2 overflow-x-auto border-b border-line pb-3">
        {methods.map(({ value, label, Icon }) => <Link key={value || "all"} href={marketHref({ ...query, saleMethod: value })} aria-current={query.saleMethod === value ? "page" : undefined} className={`interactive-chip inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${query.saleMethod === value ? "bg-grove text-on-solid" : "text-muted hover:bg-grove-soft hover:text-grove"}`}><Icon className="size-4" aria-hidden="true" />{label}</Link>)}
      </nav>
      <ActiveFilters categories={categories} />
      <div className="mt-7 lg:flex lg:items-start lg:gap-7">
        <aside className="hidden w-64 shrink-0 lg:sticky lg:top-24 lg:block">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="mb-1 flex items-center gap-2 font-bold"><SlidersHorizontal className="size-4 text-grove" aria-hidden="true" />{t("refineTitle")}</h2>
            <p className="mb-6 text-xs text-muted">{t("refineHint")}</p>
            <FiltersPanel categories={categories} />
          </div>
        </aside>
        <section aria-label={t("allProducts")} className="min-w-0 flex-1">
          <Suspense key={buildParams(query).toString()} fallback={<GridSkeleton />}><Results query={query} /></Suspense>
        </section>
      </div>
    </div>);
}

async function Results({ query }) {
    const t = await getT(dict);
    let data;
    try { data = await getMarket(query); }
    catch (error) {
        if (!(error instanceof ApiError)) throw error;
        return <MarketUnavailable />;
    }
    if (!data.items.length && data.total > 0 && (query.page ?? 1) > 1) redirect(marketHref(query, 1));
    if (!data.items.length) return (<div className="grid place-items-center rounded-3xl border border-dashed border-line bg-surface px-6 py-20 text-center">
      <span className="grid size-20 place-items-center rounded-3xl bg-grove-soft"><Sprout className="size-9 text-grove" aria-hidden="true" /></span>
      <h2 className="mt-6 text-xl font-bold">{t("noResults")}</h2>
      <p className="mt-2 max-w-sm text-sm text-muted">{t("noResultsHint")}</p>
      {(hasFilters(query) || query.q) && <Link href="/market" className="btn btn-solid mt-6">{t("reset")}</Link>}
    </div>);
    return (<>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{t("discover")}</h2>
        <p role="status" className="rounded-full border border-line bg-surface px-3 py-1 text-sm text-muted">{data.total === 1 ? t("resultsOne") : t("results", { n: data.total })}</p>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{data.items.map((product, index) => <li key={product.id}><ProductCard product={product} index={index} /></li>)}</ul>
      <Pagination page={data.page} totalPages={data.totalPages} hrefFor={(n) => marketHref(query, n)} />
    </>);
}
