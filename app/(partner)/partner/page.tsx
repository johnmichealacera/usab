import { Suspense } from "react";
import { LoadingState } from "@/components/loading-state";
import { copy } from "@/lib/copy";
import { getAuthSession } from "@/lib/auth";
import { getPartnerOpenRequests } from "@/lib/pending-counts";

async function PartnerDesk() {
  const session = await getAuthSession();
  const openRequests = session?.user
    ? await getPartnerOpenRequests(session.user.id)
    : 0;

  return (
    <main className="flex w-full flex-1 flex-col">
      <h1 className="landing-display text-5xl text-secondary sm:text-6xl">
        {copy.nav.partner}
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">{copy.shell.partnerDesk}</p>
      <article className="mt-8 flex min-h-80 w-full flex-col justify-between rounded-[2rem] bg-secondary p-8 text-white sm:p-10">
        <p className="text-lg text-white/70">{copy.shell.openRequests}</p>
        <p className="landing-display text-7xl text-primary sm:text-8xl">
          {openRequests}
        </p>
      </article>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<LoadingState className="p-6" />}>
      <PartnerDesk />
    </Suspense>
  );
}
