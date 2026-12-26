import { copy } from "@/lib/copy";

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <main className="flex w-full flex-1 flex-col">
      <h1 className="landing-display text-4xl text-secondary sm:text-5xl">{title}</h1>
      <div className="mt-8 flex min-h-72 flex-1 items-center justify-center rounded-[2rem] border border-dashed border-border/70 bg-muted/30 px-6 py-16">
        <p className="text-lg text-muted-foreground">{copy.state.empty}</p>
      </div>
    </main>
  );
}
