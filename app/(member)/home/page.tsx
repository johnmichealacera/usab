import { Suspense } from "react";
import { MemberHome } from "@/components/home/member-home";
import { LoadingState } from "@/components/loading-state";
import { requireRole } from "@/lib/require-role";

async function HomeBody() {
  const session = await requireRole(["MEMBER"]);
  return <MemberHome userId={session.user.id} />;
}

export default function Page() {
  return (
    <main className="flex w-full flex-1 flex-col">
      <Suspense fallback={<LoadingState className="text-muted-foreground" />}>
        <HomeBody />
      </Suspense>
    </main>
  );
}
