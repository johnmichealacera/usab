"use client";

import Link from "next/link";
import { Leaf } from "lucide-react";
import { SignOutButton } from "@/components/shell/sign-out-button";
import { copy } from "@/lib/copy";

export function AppShell({
  homeHref,
  title,
  subtitle,
  sidebar,
  headerAction,
  mobileNav,
  children,
}: {
  homeHref: string;
  title: string;
  subtitle: string;
  sidebar: React.ReactNode;
  headerAction?: React.ReactNode;
  mobileNav?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex h-svh overflow-hidden bg-background">
      <div
        className="pointer-events-none absolute -left-20 top-24 size-80 rounded-full bg-primary/25 blur-3xl"
        aria-hidden
      />
      <aside className="hidden h-full w-72 shrink-0 flex-col overflow-hidden bg-secondary px-5 py-6 text-white md:flex">
        <Link href={homeHref} className="mb-8 flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Leaf className="size-5" aria-hidden />
          </span>
          <span>
            <span className="block text-lg font-semibold tracking-tight">
              {copy.brand.name}
            </span>
            <span className="block text-sm text-white/65">{subtitle}</span>
          </span>
        </Link>
        <div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin">{sidebar}</div>
        <div className="mt-6 border-t border-white/10 pt-4">
          <SignOutButton tone="dark" />
        </div>
      </aside>

      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <header className="sticky top-0 z-20 border-b border-border/70 bg-background/90 backdrop-blur-sm md:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <Link href={homeHref} className="flex items-center gap-2">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Leaf className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block font-semibold tracking-tight">{title}</span>
                <span className="block text-xs text-muted-foreground">{subtitle}</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              {headerAction}
              <SignOutButton />
            </div>
          </div>
        </header>
        {mobileNav}
        <div className="flex min-h-0 flex-1 flex-col px-4 py-6 sm:px-8 lg:px-10 lg:py-10">
          {children}
        </div>
      </div>
    </div>
  );
}
