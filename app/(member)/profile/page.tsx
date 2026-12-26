import { ProfileForm } from "@/components/profile/profile-form";
import { copy } from "@/lib/copy";

export default function Page() {
  return (
    <main className="flex w-full flex-1 flex-col">
      <h1 className="landing-display text-5xl text-secondary sm:text-6xl">
        {copy.profile.title}
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">{copy.profile.lead}</p>
      <div className="mt-8">
        <ProfileForm />
      </div>
    </main>
  );
}
