import { Suspense } from "react";
import { MemberHome } from "@/components/home/member-home";
import { copy } from "@/lib/copy";
import { requireRole } from "@/lib/require-role";

async function HomeBody() {
  const session = await requireRole(["MEMBER"]);
  return <MemberHome userId={session.user.id} />;
}

export default function Page() {
  return (
    <main className="flex w-full flex-1 flex-col">
      <Suspense fallback={<p className="text-muted-foreground">{copy.state.loading}</p>}>
        <HomeBody />
      </Suspense>
    </main>
  );
}
