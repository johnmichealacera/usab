import { Suspense } from "react";
import { MemberShell } from "@/components/shell/member-shell";
import { requireRole } from "@/lib/require-role";
import { copy } from "@/lib/copy";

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
    <Suspense fallback={<p className="p-6">{copy.state.loading}</p>}>
      <MemberFrame>{children}</MemberFrame>
    </Suspense>
  );
}
