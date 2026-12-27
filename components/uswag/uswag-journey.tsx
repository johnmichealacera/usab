"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { LoadingState } from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copy } from "@/lib/copy";
import { phFormatDateTime } from "@/lib/ph-time";
import { cn } from "cn";

type DayState = "done" | "current" | "locked";
type SubmissionStatus = "PENDING" | "APPROVED" | "REJECTED";

type UswagData = {
  currentDay: number;
  journeyLength: number;
  qualifyingDays: number;
  streakDays: number;
  freezeCount: number;
  today: { dayNumber: number; title: string; instruction: string } | null;
  todayStatus: SubmissionStatus | null;
  todayNote: string | null;
  todayPhotoUrl: string | null;
  reviewNote: string | null;
  canSubmit: boolean;
  days: {
    dayNumber: number;
    title: string;
    state: DayState;
    submissionStatus: SubmissionStatus | null;
  }[];
  recent: {
    id: string;
    dayNumber: number;
    title: string;
    status: SubmissionStatus;
    photoUrl: string;
    note: string | null;
    reviewNote: string | null;
    createdAt: string;
  }[];
};

const statusLabel = {
  PENDING: copy.status.pending,
  APPROVED: copy.status.approved,
  REJECTED: copy.status.rejected,
} as const;

async function fetchUswag(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(copy.state.error);
  return (await res.json()) as UswagData;
}

function isUswagData(payload: UswagData | { error?: string }): payload is UswagData {
  return "currentDay" in payload;
}

export function UswagJourney() {
  const { data, error, isLoading, mutate } = useSWR("/api/uswag", fetchUswag);
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const previewRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  function setPhoto(next: File | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const url = next ? URL.createObjectURL(next) : null;
    previewRef.current = url;
    setFile(next);
    setPreviewUrl(url);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      toast.error(copy.uswag.photoRequired);
      return;
    }

    const body = new FormData();
    body.append("file", file);
    body.append("note", note);
    setSaving(true);
    const res = await fetch("/api/uswag", { method: "POST", body });
    const payload = (await res.json().catch(() => null)) as
      | UswagData
      | { error?: string }
      | null;
    setSaving(false);

    if (!res.ok || !payload || !isUswagData(payload)) {
      toast.error(
        payload && "error" in payload && payload.error
          ? payload.error
          : copy.state.error,
      );
      return;
    }

    setPhoto(null);
    setNote("");
    await mutate(payload, { revalidate: false });
    toast.success(copy.uswag.submitted);
  }

  if (isLoading) return <LoadingState className="text-muted-foreground" />;
  if (error || !data) return <p className="text-destructive">{copy.state.error}</p>;

  return (
    <div className="grid min-w-0 gap-6 *:min-w-0">
      <section className="grid w-full min-w-0 grid-cols-3 gap-2 sm:gap-3">
        <article className="min-w-0 rounded-[1.5rem] bg-card px-3 py-4 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5 sm:rounded-[1.75rem] sm:px-5">
          <p className="landing-display text-3xl text-secondary leading-none! sm:text-4xl">
            {data.streakDays}
          </p>
          <p className="mt-2 text-xs leading-snug text-muted-foreground sm:text-sm">
            {copy.home.streak}
          </p>
        </article>
        <article className="min-w-0 rounded-[1.5rem] bg-card px-3 py-4 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5 sm:rounded-[1.75rem] sm:px-5">
          <p className="landing-display text-3xl text-secondary leading-none! sm:text-4xl">
            {data.qualifyingDays}
            <span className="text-xl text-muted-foreground sm:text-2xl">
              {" "}
              / {data.journeyLength}
            </span>
          </p>
          <p className="mt-2 text-xs leading-snug text-muted-foreground sm:text-sm">
            {copy.home.qualifying}
          </p>
        </article>
        <article className="min-w-0 rounded-[1.5rem] bg-secondary px-3 py-4 text-white sm:rounded-[1.75rem] sm:px-5">
          <p className="landing-display text-3xl text-primary leading-none! sm:text-4xl">
            {data.freezeCount}
          </p>
          <p className="mt-2 text-xs leading-snug text-white/75 sm:text-sm">
            {copy.uswag.freezeLeft}
          </p>
        </article>
      </section>
      <p className="text-sm text-muted-foreground">{copy.uswag.freezeHint}</p>

      <section className="relative overflow-hidden rounded-[2rem] bg-secondary p-6 text-white sm:p-8">
        <div
          className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-primary/20 blur-3xl"
          aria-hidden
        />
        <div className="relative grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-sm font-medium text-primary">{copy.home.today}</p>
            <p className="mt-2 text-sm text-white/70">
              {copy.home.day} {data.currentDay} {copy.home.ofJourney}
            </p>
            <h2 className="landing-display mt-2 text-4xl leading-none! sm:text-5xl">
              {data.today?.title ?? copy.module.uswag}
            </h2>
            <p className="mt-3 max-w-lg text-base text-white/75 sm:text-lg">
              {data.today?.instruction ?? copy.moduleHint.uswag}
            </p>
            {data.todayStatus ? (
              <p className="mt-4 text-sm font-medium text-primary">
                {statusLabel[data.todayStatus]}
              </p>
            ) : null}
            {data.todayStatus === "REJECTED" ? (
              <p className="mt-2 text-sm text-white/75">
                {data.reviewNote ?? copy.uswag.retry}
              </p>
            ) : null}
            {data.todayPhotoUrl ? (
              // Local and Cloudinary URLs both land here.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.todayPhotoUrl}
                alt=""
                className="mt-4 max-h-48 rounded-[1.25rem] object-cover"
              />
            ) : null}
          </div>

          {data.canSubmit ? (
            <form className="grid gap-4 rounded-[1.5rem] bg-white/8 p-4" onSubmit={onSubmit}>
              <div className="grid gap-2">
                <Label htmlFor="uswag-photo" className="text-white">
                  {copy.field.photo}
                </Label>
                <input
                  id="uswag-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
                  onClick={() => document.getElementById("uswag-photo")?.click()}
                >
                  {file ? file.name : copy.action.upload}
                </Button>
                {previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt=""
                    className="max-h-48 rounded-[1.25rem] object-cover"
                  />
                ) : null}
                <p className="text-sm text-white/70">{copy.upload.hint}</p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="uswag-note" className="text-white">
                  {copy.field.note}
                </Label>
                <textarea
                  id="uswag-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder={copy.uswag.noteHint}
                  maxLength={280}
                  className="min-h-24 rounded-2xl border border-white/20 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-white/45 focus-visible:border-primary"
                />
              </div>
              <Button type="submit" className="h-12 rounded-full text-base" disabled={saving}>
                {saving ? copy.state.submitting : copy.uswag.submit}
              </Button>
            </form>
          ) : (
            <div className="grid content-center rounded-[1.5rem] bg-white/8 p-5">
              <p className="text-lg font-medium">
                {data.todayStatus === "APPROVED"
                  ? copy.status.approved
                  : copy.home.waiting}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="grid min-w-0 gap-3">
        <h2 className="text-xl font-semibold tracking-tight text-secondary">
          {copy.uswag.calendar}
        </h2>
        <div className="grid min-w-0 grid-cols-7 gap-2 sm:grid-cols-11">
          {data.days.map((day) => (
            <div
              key={day.dayNumber}
              title={`${copy.home.day} ${day.dayNumber}: ${day.title}`}
              className={cn(
                "grid aspect-square place-items-center rounded-2xl text-sm font-semibold",
                day.state === "done" && "bg-secondary text-white",
                day.state === "current" && "bg-primary text-primary-foreground ring-2 ring-secondary",
                day.state === "locked" && "bg-muted text-muted-foreground",
              )}
            >
              <span className="sr-only">
                {day.state === "done"
                  ? copy.uswag.done
                  : day.state === "current"
                    ? copy.uswag.current
                    : copy.uswag.locked}
              </span>
              {day.dayNumber}
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-xl font-semibold tracking-tight text-secondary">
          {copy.uswag.recent}
        </h2>
        {data.recent.length === 0 ? (
          <p className="rounded-[1.5rem] border border-dashed border-border/70 bg-muted/30 px-5 py-8 text-muted-foreground">
            {copy.uswag.emptyRecent}
          </p>
        ) : (
          <ul className="grid gap-3">
            {data.recent.map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-4 rounded-[1.5rem] bg-card px-4 py-3 shadow-[0_18px_50px_rgb(13_73_55/0.06)] ring-1 ring-black/5"
              >
                {/* Local and Cloudinary URLs both land here. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.photoUrl}
                  alt=""
                  className="size-14 rounded-2xl bg-muted object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-secondary">
                    {copy.home.day} {item.dayNumber}: {item.title}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {phFormatDateTime(item.createdAt)}
                  </p>
                  {item.status === "REJECTED" ? (
                    <p className="mt-1 text-sm text-secondary">
                      {item.reviewNote ?? copy.uswag.retry}
                    </p>
                  ) : null}
                </div>
                <p className="text-sm font-medium text-secondary">
                  {statusLabel[item.status]}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
