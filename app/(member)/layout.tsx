import { Suspense } from "react";
import { RoleGuard } from "@/components/role-guard";
import { copy } from "@/lib/copy";

export default function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<p className="p-6">{copy.state.loading}</p>}>
      <RoleGuard roles={["MEMBER", "PARTNER"]}>{children}</RoleGuard>
    </Suspense>
  );
}
