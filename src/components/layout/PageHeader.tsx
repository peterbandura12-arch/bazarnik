export function PageHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <header className="border-b border-white/5 pb-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink-900">{title}</h1>
      {description ? (
        <p className="mt-2 max-w-3xl text-ink-600">{description}</p>
      ) : null}
    </header>
  );
}
