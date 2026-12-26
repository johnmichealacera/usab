"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { NavLink } from "@/components/shell/nav-link";
import { copy } from "@/lib/copy";

export function PartnerShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <AppShell
      homeHref="/partner"
      title={copy.brand.name}
      subtitle={copy.role.partner}
      headerAction={
        <button
          type="button"
          className="rounded-full px-3 py-2 text-sm font-medium text-secondary"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {copy.nav.more}
        </button>
      }
      sidebar={
        <nav className="grid gap-1">
          <NavLink href="/partner" label={copy.shell.partnerDesk} tone="sidebar" />
        </nav>
      }
      mobileNav={
        menuOpen ? (
          <nav className="grid gap-1 border-b border-border/70 px-4 py-3 md:hidden">
            <NavLink
              href="/partner"
              label={copy.shell.partnerDesk}
              onNavigate={() => setMenuOpen(false)}
            />
          </nav>
        ) : null
      }
    >
      {children}
    </AppShell>
  );
}
