export default function Loading() {
  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto h-4 w-48 animate-pulse rounded bg-white/5" />
        <div className="mx-auto mt-5 h-12 w-full animate-pulse rounded-2xl bg-gradient-to-r from-brand-500/10 via-purple-500/10 to-fuchsia-500/10" />
        <div className="mx-auto mt-4 h-12 w-2/3 animate-pulse rounded-2xl bg-white/5" />
      </div>
      <div className="mt-14 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-[76px] animate-pulse rounded-2xl bg-ink-100/70 ring-1 ring-white/10"
          />
        ))}
      </div>
    </div>
  );
}
