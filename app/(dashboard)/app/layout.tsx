import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { AICommandBar } from "@/components/ai/AICommandBar";
import { requireBusinessContextForPage } from "@/lib/page-context";
import type { ReactNode } from "react";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const context = await requireBusinessContextForPage();

  return (
    <div className="min-h-screen w-full overflow-x-clip">
      <Sidebar />
      <div className="relative flex min-h-screen min-w-0 flex-col md:ml-[17rem]">
        <Topbar businessId={context.businessId} />
        <main className="min-w-0 flex-1 overflow-x-hidden p-4 pb-16 md:p-7 md:pb-16">{children}</main>
        <AICommandBar />
      </div>
    </div>
  );
}
