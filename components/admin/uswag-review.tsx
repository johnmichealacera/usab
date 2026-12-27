"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import useSWR from "swr";
import { LoadingState } from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copy } from "@/lib/copy";
import { phFormatDateTime } from "@/lib/ph-time";

type QueueData = {
  freezeGrantLimit: number;
  pending: {
    id: string;
    photoUrl: string;
    note: string | null;
    createdAt: string;
    memberId: string;
    memberName: string;
    freezeCount: number;
    streakDays: number;
    dayNumber: number;
    title: string;
    instruction: string;
    bungaReward: number;
  }[];
  members: {
    id: string;
    name: string;
    freezeCount: number;
    streakDays: number;
  }[];
};

type HistoryData = {
  items: {
    id: string;
    photoUrl: string;
    note: string | null;
    reviewNote: string | null;
    status: "APPROVED" | "REJECTED";
    reviewedAt: string;
    memberName: string;
    reviewerName: string | null;
    dayNumber: number;
    title: string;
  }[];
  page: number;
  pages: number;
  total: number;
};

async function fetchQueue(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(copy.state.error);
  return (await res.json()) as QueueData;
}

async function fetchHistory(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(copy.state.error);
  return (await res.json()) as HistoryData;
}

function isQueueData(payload: QueueData | { error?: string }): payload is QueueData {
  return "pending" in payload;
}

const historyStatus = {
  APPROVED: copy.status.approved,
  REJECTED: copy.status.rejected,
} as const;

export function UswagReview() {
  const router = useRouter();
  const { data, error, isLoading, mutate } = useSWR("/api/admin/uswag", fetchQueue);
  const [page, setPage] = useState(1);
  const {
    data: history,
    error: historyError,
    isLoading: historyLoading,
    mutate: mutateHistory,
  } = useSWR(`/api/admin/uswag/history?page=${page}`, fetchHistory);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function applyQueue(res: Response, success: string) {
    const payload = (await res.json().catch(() => null)) as
      | QueueData
      | { error?: string }
      | null;
    if (!res.ok || !payload || !isQueueData(payload)) {
      toast.error(
        payload && "error" in payload && payload.error
          ? payload.error
          : copy.state.error,
      );
      return false;
    }
    await mutate(payload, { revalidate: false });
    router.refresh();
    toast.success(success);
    return true;
  }

  async function review(submissionId: string, action: "approve" | "reject") {
    if (action === "reject" && !feedback.trim()) {
      toast.error(copy.uswagReview.feedbackRequired);
      return;
    }

    setBusyId(submissionId);
    const res = await fetch("/api/admin/uswag/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submissionId,
        action,
        reviewNote: action === "reject" ? feedback.trim() : undefined,
      }),
    });
    const ok = await applyQueue(
      res,
      action === "approve" ? copy.uswagReview.approved : copy.uswagReview.rejected,
    );
    setBusyId(null);
    if (ok) {
      setRejectId(null);
      setFeedback("");
      setPage(1);
      await mutateHistory();
    }
  }

  async function grantFreeze(userId: string) {
    setBusyId(userId);
    const res = await fetch("/api/admin/uswag/freeze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    await applyQueue(res, copy.uswagReview.freezeGranted);
    setBusyId(null);
  }

  if (isLoading) return <LoadingState className="text-muted-foreground" />;
  if (error || !data) return <p className="text-destructive">{copy.state.error}</p>;

  return (
    <div className="grid min-w-0 gap-8 *:min-w-0">
      <section className="grid gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight text-secondary">
            {copy.uswagReview.queue}
          </h2>
          <p className="text-sm text-muted-foreground">
            {data.pending.length} {copy.shell.pending}
          </p>
        </div>

        {data.pending.length === 0 ? (
          <p className="rounded-[1.5rem] border border-dashed border-border/70 bg-muted/30 px-5 py-8 text-muted-foreground">
            {copy.uswagReview.empty}
          </p>
        ) : (
          <ul className="grid gap-4">
            {data.pending.map((item) => (
              <li
                key={item.id}
                className="overflow-hidden rounded-[1.75rem] bg-card shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5"
              >
                <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
                  {/* Local and Cloudinary URLs both land here. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.photoUrl}
                    alt=""
                    className="h-56 w-full bg-muted object-cover lg:h-full"
                  />
                  <div className="grid gap-4 p-5 sm:p-6">
                    <div>
                      <p className="text-sm font-medium text-secondary">
                        {item.memberName}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {copy.home.day} {item.dayNumber} {copy.home.ofJourney}
                      </p>
                      <h3 className="landing-display mt-2 text-3xl text-secondary leading-none!">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-sm text-muted-foreground">
                        {item.instruction}
                      </p>
                    </div>
                    {item.note ? (
                      <p className="rounded-2xl bg-muted/50 px-4 py-3 text-sm text-secondary">
                        {item.note}
                      </p>
                    ) : null}
                    <p className="text-sm text-muted-foreground">
                      {phFormatDateTime(item.createdAt)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {copy.home.streak}: {item.streakDays}. {copy.uswag.freezeLeft}:{" "}
                      {item.freezeCount}
                    </p>
                    {rejectId === item.id ? (
                      <div className="grid gap-2">
                        <Label htmlFor={`reject-${item.id}`}>
                          {copy.uswagReview.feedback}
                        </Label>
                        <textarea
                          id={`reject-${item.id}`}
                          value={feedback}
                          onChange={(event) => setFeedback(event.target.value)}
                          placeholder={copy.uswagReview.feedbackHint}
                          maxLength={280}
                          className="min-h-24 rounded-2xl border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring"
                        />
                      </div>
                    ) : null}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        className="h-11 rounded-full px-5"
                        disabled={busyId === item.id}
                        onClick={() => review(item.id, "approve")}
                      >
                        {copy.action.approve}
                      </Button>
                      {rejectId === item.id ? (
                        <>
                          <Button
                            variant="destructive"
                            className="h-11 rounded-full px-5"
                            disabled={busyId === item.id}
                            onClick={() => review(item.id, "reject")}
                          >
                            {copy.action.reject}
                          </Button>
                          <Button
                            variant="outline"
                            className="h-11 rounded-full px-5"
                            disabled={busyId === item.id}
                            onClick={() => {
                              setRejectId(null);
                              setFeedback("");
                            }}
                          >
                            {copy.action.cancel}
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="outline"
                          className="h-11 rounded-full px-5"
                          disabled={busyId === item.id}
                          onClick={() => {
                            setRejectId(item.id);
                            setFeedback("");
                          }}
                        >
                          {copy.action.reject}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight text-secondary">
            {copy.uswagReview.history}
          </h2>
          {history ? (
            <p className="text-sm text-muted-foreground">{history.total}</p>
          ) : null}
        </div>

        {historyLoading ? (
          <LoadingState className="text-muted-foreground" />
        ) : historyError || !history ? (
          <p className="text-destructive">{copy.state.error}</p>
        ) : history.items.length === 0 ? (
          <p className="rounded-[1.5rem] border border-dashed border-border/70 bg-muted/30 px-5 py-8 text-muted-foreground">
            {copy.uswagReview.emptyHistory}
          </p>
        ) : (
          <>
            <ul className="grid gap-3">
              {history.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-4 rounded-[1.5rem] bg-card px-4 py-3 shadow-[0_18px_50px_rgb(13_73_55/0.06)] ring-1 ring-black/5"
                >
                  {/* Local and Cloudinary URLs both land here. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.photoUrl}
                    alt=""
                    className="size-16 shrink-0 rounded-2xl bg-muted object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-secondary">
                      {item.memberName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {copy.home.day} {item.dayNumber}: {item.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {phFormatDateTime(item.reviewedAt)}
                    </p>
                    {item.reviewerName ? (
                      <p className="text-sm text-muted-foreground">
                        {copy.uswagReview.reviewedBy} {item.reviewerName}
                      </p>
                    ) : null}
                    {item.reviewNote ? (
                      <p className="mt-2 text-sm text-secondary">{item.reviewNote}</p>
                    ) : null}
                  </div>
                  <p className="shrink-0 text-sm font-medium text-secondary">
                    {historyStatus[item.status]}
                  </p>
                </li>
              ))}
            </ul>
            {history.pages > 1 ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button
                  variant="outline"
                  className="h-10 rounded-full px-4"
                  disabled={history.page <= 1}
                  onClick={() => setPage(history.page - 1)}
                >
                  {copy.action.back}
                </Button>
                <p className="text-sm text-muted-foreground">
                  {copy.uswagReview.page} {history.page} / {history.pages}
                </p>
                <Button
                  variant="outline"
                  className="h-10 rounded-full px-4"
                  disabled={history.page >= history.pages}
                  onClick={() => setPage(history.page + 1)}
                >
                  {copy.action.next}
                </Button>
              </div>
            ) : null}
          </>
        )}
      </section>

      <section className="grid gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-secondary">
            {copy.uswagReview.freezeSection}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {copy.uswagReview.freezeLimit} {data.freezeGrantLimit}. {copy.uswag.freezeHint}
          </p>
        </div>
        <ul className="grid gap-3">
          {data.members.map((member) => {
            const atLimit = member.freezeCount >= data.freezeGrantLimit;
            return (
              <li
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] bg-card px-4 py-3 shadow-[0_18px_50px_rgb(13_73_55/0.06)] ring-1 ring-black/5"
              >
                <div>
                  <p className="font-medium text-secondary">{member.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {copy.uswag.freezeLeft}: {member.freezeCount} / {data.freezeGrantLimit}
                  </p>
                </div>
                <Button
                  variant={atLimit ? "outline" : "secondary"}
                  className="h-10 rounded-full px-4"
                  disabled={atLimit || busyId === member.id}
                  onClick={() => grantFreeze(member.id)}
                >
                  {atLimit ? copy.uswagReview.freezeAtLimit : copy.uswagReview.grantFreeze}
                </Button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
