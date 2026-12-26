import { PagpukawFeed } from "@/components/pagpukaw/pagpukaw-feed";
import { copy } from "@/lib/copy";

export default function Page() {
  return (
    <main className="flex w-full flex-1 flex-col">
      <h1 className="landing-display text-5xl text-secondary sm:text-6xl">
        {copy.pagpukaw.title}
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">{copy.pagpukaw.lead}</p>
      <div className="mt-8">
        <PagpukawFeed />
      </div>
    </main>
  );
}
