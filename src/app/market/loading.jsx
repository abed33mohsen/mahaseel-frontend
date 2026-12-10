import GridSkeleton from "@/features/market/list/ProductGridSkeleton";
export default function MarketLoading() {
    return (<div className="wrap py-6 sm:py-10 lg:py-12" role="status" aria-label="Loading / جارٍ التحميل">
      <div aria-hidden="true" className="animate-pulse rounded-3xl border border-line bg-surface p-5 motion-reduce:animate-none sm:p-8 lg:p-10">
        <div className="h-4 w-40 rounded bg-grove-soft" />
        <div className="mt-4 h-12 w-48 rounded-xl bg-line/60" />
        <div className="mt-4 h-4 w-3/4 rounded bg-line/60" />
        <div className="mt-7 h-14 rounded-2xl bg-grove-soft" />
      </div>
      <div aria-hidden="true" className="my-7 flex animate-pulse gap-3 motion-reduce:animate-none">
        {[0, 1, 2].map((n) => <div key={n} className="h-11 w-28 rounded-xl bg-line/60" />)}
      </div>
      <div className="lg:ps-[17.75rem]"><GridSkeleton /></div>
    </div>);
}
