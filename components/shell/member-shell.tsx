"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { NavLink } from "@/components/shell/nav-link";
import { copy } from "@/lib/copy";

const memberLinks = [
  { href: "/home", label: copy.nav.home },
  { href: "/uswag", label: copy.module.uswag },
  { href: "/pag-ila", label: copy.module.pagIla },
  { href: "/agihan", label: copy.module.agihan },
  { href: "/merkado", label: copy.module.merkado },
  { href: "/bunga", label: copy.module.bunga },
  { href: "/pagpukaw", label: copy.module.pagpukaw },
  { href: "/duyog", label: copy.module.duyog },
  { href: "/profile", label: copy.nav.profile },
] as const;

export function MemberShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <AppShell
      homeHref="/home"
      title={copy.brand.name}
      subtitle={copy.role.member}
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
          {memberLinks.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              tone="sidebar"
            />
          ))}
        </nav>
      }
      mobileNav={
        menuOpen ? (
          <nav className="grid gap-1 border-b border-border/70 px-4 py-3 md:hidden">
            {memberLinks.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                onNavigate={() => setMenuOpen(false)}
              />
            ))}
          </nav>
        ) : null
      }
    >
      {children}
    </AppShell>
  );
}
