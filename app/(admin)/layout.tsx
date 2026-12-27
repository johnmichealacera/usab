import { Suspense } from "react";
import { LoadingState } from "@/components/loading-state";
import { AdminShell } from "@/components/shell/admin-shell";
import { requireRole } from "@/lib/require-role";
import { getPendingCounts } from "@/lib/pending-counts";

async function AdminFrame({ children }: { children: React.ReactNode }) {
  const session = await requireRole(["COORDINATOR", "ADMIN"]);
  const counts = await getPendingCounts();
  return (
    <AdminShell role={session.user.role} counts={counts}>
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<LoadingState className="p-6" />}>
      <AdminFrame>{children}</AdminFrame>
    </Suspense>
  );
}
