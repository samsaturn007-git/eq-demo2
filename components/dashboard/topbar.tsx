import { SignOutButton } from "@/components/auth/signout-button";

type DashboardTopbarProps = {
  userId: string;
  businessId: string;
};

export function DashboardTopbar({ userId, businessId }: DashboardTopbarProps) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
      <div>
        <p className="text-xs uppercase tracking-[0.15em] text-slate-500">Active Business</p>
        <p className="text-sm font-medium text-slate-900">{businessId}</p>
      </div>

      <div className="flex items-center gap-3">
        <p className="hidden text-xs text-slate-500 md:block">User: {userId}</p>
        <SignOutButton />
      </div>
    </header>
  );
}
