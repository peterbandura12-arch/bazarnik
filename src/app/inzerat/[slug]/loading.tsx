export default function Loading() {
  return (
    <div className="container-page py-8">
      <div className="h-4 w-64 animate-pulse rounded bg-white/5" />
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl ring-1 ring-white/10">
            <div className="aspect-[4/3] animate-pulse bg-gradient-to-br from-brand-500/10 to-white/5" />
            <div className="space-y-3 bg-ink-100/70 p-6">
              <div className="h-5 w-3/4 animate-pulse rounded bg-white/5" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-white/5" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-white/5" />
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="h-24 animate-pulse rounded-2xl bg-ink-100/70 ring-1 ring-white/10" />
          <div className="h-40 animate-pulse rounded-2xl bg-ink-100/70 ring-1 ring-white/10" />
          <div className="h-32 animate-pulse rounded-2xl bg-ink-100/70 ring-1 ring-white/10" />
        </div>
      </div>
    </div>
  );
}
