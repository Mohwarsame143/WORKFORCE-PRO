"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { WorkforceStore } from "@/lib/db/store";

export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    const user = WorkforceStore.getActiveUser();
    if (user.role === "manager") {
      router.replace("/dashboard/manager");
    } else if (user.role === "admin") {
      router.replace("/dashboard/admin");
    } else {
      router.replace("/dashboard/worker");
    }
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="text-xs text-muted-foreground font-semibold uppercase tracking-widest animate-pulse">
          Routing to Workspace...
        </p>
      </div>
    </div>
  );
}
