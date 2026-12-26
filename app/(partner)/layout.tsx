import { Suspense } from "react";
import { PartnerShell } from "@/components/shell/partner-shell";
import { requireRole } from "@/lib/require-role";
import { copy } from "@/lib/copy";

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
    <Suspense fallback={<p className="p-6">{copy.state.loading}</p>}>
      <PartnerFrame>{children}</PartnerFrame>
    </Suspense>
  );
}
