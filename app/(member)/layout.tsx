import { Suspense } from "react";
import { LoadingState } from "@/components/loading-state";
import { MemberShell } from "@/components/shell/member-shell";
import { requireRole } from "@/lib/require-role";

async function MemberFrame({ children }: { children: React.ReactNode }) {
  await requireRole(["MEMBER"]);
  return <MemberShell>{children}</MemberShell>;
}

export default function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<LoadingState className="p-6" />}>
      <MemberFrame>{children}</MemberFrame>
    </Suspense>
  );
}
