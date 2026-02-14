import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { AICommandBar } from "@/components/ai/AICommandBar";
import { requireBusinessContextForPage } from "@/lib/page-context";
import type { ReactNode } from "react";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const context = await requireBusinessContextForPage();

  return (
    <div className="min-h-screen md:grid md:grid-cols-[17rem_1fr]">
      <Sidebar />
      <div className="relative flex min-h-screen flex-col">
        <Topbar businessId={context.businessId} />
        <main className="flex-1 p-4 pb-36 md:p-7 md:pb-36">{children}</main>
        <AICommandBar />
      </div>
    </div>
  );
}
