"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import useSWR from "swr";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingState } from "@/components/loading-state";
import { SignOutButton } from "@/components/shell/sign-out-button";
import { copy } from "@/lib/copy";

const profileSchema = z.object({
  name: z.string().trim().min(1, copy.auth.nameRequired),
  orgLabel: z.string().trim(),
  hideRecognition: z.boolean(),
});

type ProfileValues = z.infer<typeof profileSchema>;

type Profile = {
  name: string;
  email: string;
  affiliationType: "HOUSEHOLD" | "SCHOOL" | "BARANGAY" | "PARTNER";
  orgLabel: string | null;
  avatarUrl: string | null;
  consentStatus: "NOT_REQUIRED" | "PENDING" | "GRANTED";
  hideRecognition: boolean;
};

const affiliationLabel = {
  HOUSEHOLD: copy.affiliation.household,
  SCHOOL: copy.affiliation.school,
  BARANGAY: copy.affiliation.barangay,
  PARTNER: copy.role.partner,
} as const;

const consentLabel = {
  NOT_REQUIRED: copy.consentStatus.notRequired,
  PENDING: copy.consentStatus.pending,
  GRANTED: copy.consentStatus.granted,
} as const;

async function fetchProfile(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(copy.state.error);
  return (await res.json()) as Profile;
}

export function ProfileForm() {
  const { data, error, isLoading, mutate } = useSWR("/api/profile", fetchProfile);
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", orgLabel: "", hideRecognition: false },
  });

  useEffect(() => {
    if (!data) return;
    form.reset({
      name: data.name,
      orgLabel: data.orgLabel ?? "",
      hideRecognition: data.hideRecognition,
    });
  }, [data, form]);

  async function onSubmit(values: ProfileValues) {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      toast.error(copy.state.error);
      return;
    }
    await mutate();
    toast.success(copy.profile.saved);
  }

  async function onAvatar(file: File | undefined) {
    if (!file) return;
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body });
    const payload = (await res.json().catch(() => null)) as
      | { url?: string; error?: string }
      | null;
    if (!res.ok || !payload?.url) {
      toast.error(payload?.error ?? copy.upload.failed);
      return;
    }
    const saved = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ avatarUrl: payload.url }),
    });
    if (!saved.ok) {
      toast.error(copy.upload.failed);
      return;
    }
    await mutate();
    toast.success(copy.profile.avatarUpdated);
  }

  if (isLoading) return <LoadingState className="text-muted-foreground" />;
  if (error || !data) return <p className="text-destructive">{copy.state.error}</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <section className="rounded-[2rem] bg-card p-6 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5">
        <div className="mx-auto flex size-28 items-center justify-center overflow-hidden rounded-[1.75rem] bg-muted">
          {data.avatarUrl ? (
            // Local and Cloudinary URLs both land here.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.avatarUrl} alt="" className="size-full object-cover" />
          ) : (
            <span className="landing-display text-4xl text-secondary">
              {data.name.slice(0, 1)}
            </span>
          )}
        </div>
        <div className="mt-5 grid gap-2">
          <Label htmlFor="avatar">{copy.field.photo}</Label>
          <input
            id="avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => onAvatar(event.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-full"
            onClick={() => document.getElementById("avatar")?.click()}
          >
            {copy.action.upload}
          </Button>
          <p className="text-sm text-muted-foreground">{copy.upload.hint}</p>
        </div>
      </section>

      <form
        className="grid gap-5 rounded-[2rem] bg-card p-6 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5 sm:p-8"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <div className="grid gap-2">
          <Label htmlFor="name">{copy.field.name}</Label>
          <Input id="name" className="h-11" {...form.register("name")} />
          {form.formState.errors.name ? (
            <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
          ) : null}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">{copy.field.email}</Label>
          <Input id="email" className="h-11" value={data.email} disabled />
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">{copy.profile.affiliation}</p>
            <p className="mt-1 font-medium text-secondary">
              {affiliationLabel[data.affiliationType]}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{copy.profile.consent}</p>
            <p className="mt-1 font-medium text-secondary">
              {consentLabel[data.consentStatus]}
            </p>
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="orgLabel">{copy.profile.org}</Label>
          <Input id="orgLabel" className="h-11" {...form.register("orgLabel")} />
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1 size-4 accent-secondary"
            {...form.register("hideRecognition")}
          />
          <span>
            <span className="font-medium text-secondary">{copy.profile.hideRecognition}</span>
            <span className="mt-1 block text-muted-foreground">
              {copy.profile.hideRecognitionHint}
            </span>
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" className="h-11 rounded-full px-5" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? copy.state.saving : copy.action.save}
          </Button>
          <SignOutButton />
        </div>
      </form>
    </div>
  );
}
