import { Smile } from "lucide-react";
import { copy } from "@/lib/copy";
import { cn } from "cn";

export function LoadingState({ className }: { className?: string }) {
  return (
    <p
      role="status"
      className={cn("inline-flex items-center gap-2", className)}
    >
      {copy.state.loading}
      <Smile className="size-4 shrink-0 text-primary" strokeWidth={2.25} aria-hidden />
    </p>
  );
}
