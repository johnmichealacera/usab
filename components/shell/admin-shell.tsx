"use client";

import { useState } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { NavLink } from "@/components/shell/nav-link";
import { copy } from "@/lib/copy";
import type { AppRole } from "@/lib/auth";

type Counts = {
  uswag: number;
  pagIla: number;
  merkado: number;
  bunga: number;
  duyog: number;
  consent: number;
};

export function AdminShell({
  role,
  counts,
  children,
}: {
  role: AppRole;
  counts: Counts;
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const subtitle = role === "ADMIN" ? copy.role.admin : copy.role.coordinator;
  const links = [
    { href: "/admin", label: copy.nav.admin },
    { href: "/admin/uswag", label: copy.module.uswag, count: counts.uswag },
    { href: "/admin/pag-ila", label: copy.module.pagIla, count: counts.pagIla },
    { href: "/admin/agihan", label: copy.module.agihan },
    { href: "/admin/merkado", label: copy.module.merkado, count: counts.merkado },
    { href: "/admin/bunga", label: copy.module.bunga, count: counts.bunga },
    { href: "/admin/duyog", label: copy.module.duyog, count: counts.duyog },
    ...(role === "ADMIN"
      ? [
          { href: "/admin/users", label: copy.admin.users, count: counts.consent },
          { href: "/admin/reports", label: copy.admin.reports },
          { href: "/admin/settings", label: copy.admin.settings },
        ]
      : []),
  ];

  return (
    <AppShell
      homeHref="/admin"
      title={copy.brand.name}
      subtitle={subtitle}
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
          {links.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              count={item.count}
              tone="sidebar"
            />
          ))}
        </nav>
      }
      mobileNav={
        menuOpen ? (
          <nav className="grid gap-1 border-b border-border/70 px-4 py-3 md:hidden">
            {links.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                count={item.count}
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
