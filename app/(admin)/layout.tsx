import { Suspense } from "react";
import { AdminShell } from "@/components/shell/admin-shell";
import { requireRole } from "@/lib/require-role";
import { getPendingCounts } from "@/lib/pending-counts";
import { copy } from "@/lib/copy";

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
    <Suspense fallback={<p className="p-6">{copy.state.loading}</p>}>
      <AdminFrame>{children}</AdminFrame>
    </Suspense>
  );
}
