"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

export function NavLink({
  href,
  label,
  count,
  tone = "light",
  onNavigate,
}: {
  href: string;
  label: string;
  count?: number;
  tone?: "light" | "sidebar";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = pathname === href;
  const sidebar = tone === "sidebar";

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "flex items-center justify-between gap-2 rounded-2xl px-3 py-2 text-sm font-medium",
        sidebar && "px-4 py-3 text-base",
        active && "bg-primary text-primary-foreground",
        !active && sidebar && "text-white/80 hover:bg-white/10 hover:text-white",
        !active && !sidebar && "text-secondary hover:bg-muted",
      )}
    >
      <span>{label}</span>
      {typeof count === "number" ? (
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-xs",
            active && "bg-secondary text-primary",
            !active && sidebar && "bg-white/10 text-primary",
            !active && !sidebar && "bg-muted text-secondary",
          )}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
