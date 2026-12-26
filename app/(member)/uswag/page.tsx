import { UswagJourney } from "@/components/uswag/uswag-journey";
import { copy } from "@/lib/copy";

export default function Page() {
  return (
    <main className="flex w-full min-w-0 flex-1 flex-col">
      <h1 className="landing-display text-5xl text-secondary sm:text-6xl">
        {copy.module.uswag}
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">{copy.uswag.lead}</p>
      <div className="mt-8">
        <UswagJourney />
      </div>
    </main>
  );
}
