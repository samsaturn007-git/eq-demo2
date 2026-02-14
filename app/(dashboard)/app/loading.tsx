export default function DashboardLoading() {
  return (
    <div className="space-y-5">
      <div className="h-5 w-48 animate-pulse rounded bg-slate-200/70 dark:bg-white/10" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="eq-surface h-28 animate-pulse rounded-2xl bg-slate-100/70 dark:bg-white/[0.03]" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="eq-surface h-72 animate-pulse rounded-2xl bg-slate-100/70 dark:bg-white/[0.03]" />
        <div className="eq-surface h-72 animate-pulse rounded-2xl bg-slate-100/70 dark:bg-white/[0.03]" />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="eq-surface h-72 animate-pulse rounded-2xl bg-slate-100/70 dark:bg-white/[0.03]" />
        <div className="eq-surface h-72 animate-pulse rounded-2xl bg-slate-100/70 dark:bg-white/[0.03]" />
      </div>
    </div>
  );
}
