import { Suspense } from "react";
import { LoadingState } from "@/components/loading-state";
import { PartnerShell } from "@/components/shell/partner-shell";
import { requireRole } from "@/lib/require-role";

async function PartnerFrame({ children }: { children: React.ReactNode }) {
  await requireRole(["PARTNER"]);
  return <PartnerShell>{children}</PartnerShell>;
}

export default function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<LoadingState className="p-6" />}>
      <PartnerFrame>{children}</PartnerFrame>
    </Suspense>
  );
}
