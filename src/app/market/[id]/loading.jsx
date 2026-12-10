export default function ProductLoading() {
    const bone = "rounded-xl bg-line/60";
    return (<div className="wrap animate-pulse py-8 motion-reduce:animate-none" role="status" aria-label="Loading / جارٍ التحميل">
      <div aria-hidden="true">
        <div className={`h-10 w-36 ${bone}`} />
        <div className={`mt-6 h-6 w-24 ${bone}`} />
        <div className={`mt-4 h-10 w-2/3 ${bone}`} />
        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)] lg:gap-8">
          <div><div className="aspect-[4/3] rounded-3xl bg-grove-soft" /><div className="mt-4 flex gap-2">{[0, 1, 2].map((n) => <div key={n} className={`h-20 w-24 ${bone}`} />)}</div></div>
          <div className="space-y-5"><div className="h-72 rounded-3xl border border-line bg-surface p-6"><div className={`h-12 w-40 ${bone}`} /><div className={`mt-8 h-14 ${bone}`} /><div className="mt-6 h-14 rounded-2xl bg-grove-soft" /></div><div className={`h-24 ${bone}`} /></div>
        </div>
      </div>
    </div>);
}
