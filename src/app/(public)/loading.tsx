export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-wide px-4 sm:px-6 lg:px-8 py-12 space-y-10 animate-pulse">
      <div className="space-y-4 max-w-2xl">
        <div className="h-5 w-40 rounded-full bg-surface-alt" />
        <div className="h-12 w-full rounded-xl bg-surface-alt" />
        <div className="h-6 w-3/4 rounded-lg bg-surface-alt" />
      </div>
      <div className="h-[420px] w-full rounded-3xl bg-surface-alt border border-border" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-72 rounded-2xl bg-surface-alt border border-border" />
        <div className="h-72 rounded-2xl bg-surface-alt border border-border" />
        <div className="h-72 rounded-2xl bg-surface-alt border border-border" />
      </div>
    </div>
  );
}
