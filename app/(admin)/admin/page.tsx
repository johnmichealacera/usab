import { Suspense } from "react";
import Link from "next/link";
import { LoadingState } from "@/components/loading-state";
import { copy } from "@/lib/copy";
import { getAuthSession } from "@/lib/auth";
import { getPendingCounts } from "@/lib/pending-counts";

async function AdminHome() {
  const session = await getAuthSession();
  const counts = await getPendingCounts();
  const queues = [
    { href: "/admin/uswag", label: copy.module.uswag, count: counts.uswag },
    { href: "/admin/pag-ila", label: copy.module.pagIla, count: counts.pagIla },
    { href: "/admin/merkado", label: copy.module.merkado, count: counts.merkado },
    { href: "/admin/bunga", label: copy.module.bunga, count: counts.bunga },
    { href: "/admin/duyog", label: copy.module.duyog, count: counts.duyog },
    ...(session?.user.role === "ADMIN"
      ? [{ href: "/admin/users", label: copy.shell.consent, count: counts.consent }]
      : []),
  ];

  return (
    <main className="flex w-full flex-1 flex-col">
      <h1 className="landing-display text-5xl text-secondary sm:text-6xl">
        {copy.nav.admin}
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">{copy.shell.queues}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {queues.map((queue) => (
          <Link
            key={queue.href}
            href={queue.href}
            className="flex min-h-72 flex-col justify-between rounded-[2rem] bg-card p-7 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5 sm:p-8"
          >
            <p className="text-lg font-medium text-muted-foreground">{queue.label}</p>
            <div>
              <p className="landing-display text-6xl text-secondary sm:text-7xl">
                {queue.count}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">{copy.shell.pending}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<LoadingState className="p-6" />}>
      <AdminHome />
    </Suspense>
  );
}
