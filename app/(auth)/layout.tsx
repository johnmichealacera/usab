import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/auth";
import { LoadingState } from "@/components/loading-state";
import { homePathForRole } from "@/lib/home-path";

async function GuestOnly({ children }: { children: React.ReactNode }) {
  const session = await getAuthSession();

  if (session?.user) {
    redirect(homePathForRole(session.user.role));
  }

  return children;
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-full flex-1 items-center justify-center overflow-hidden px-4 py-8">
      <div
        className="pointer-events-none absolute -left-1/4 top-0 h-105 w-105 rounded-full bg-primary/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-1/4 bottom-0 h-95 w-95 rounded-full bg-teal-500/10 blur-3xl"
        aria-hidden
      />
      <div className="relative w-full max-w-md">
        <Suspense fallback={<LoadingState />}>
          <GuestOnly>{children}</GuestOnly>
        </Suspense>
      </div>
    </main>
  );
}
