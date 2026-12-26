"use client";

import { signOut } from "next-auth/react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy";

export function SignOutButton({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <Button
      type="button"
      variant="ghost"
      className={cn(
        "h-10 rounded-full px-3",
        tone === "dark" &&
          "w-full justify-start text-white hover:bg-white/10 hover:text-white",
      )}
      onClick={() => signOut({ callbackUrl: "/sign-in" })}
    >
      {copy.nav.signOut}
    </Button>
  );
}
