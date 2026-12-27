"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import useSWR from "swr";
import { LoadingState } from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy";
import { phFormatDateTime } from "@/lib/ph-time";

type QueueData = {
  pending: {
    id: string;
    createdAt: string;
    memberName: string;
    voucherName: string;
    cost: number;
  }[];
};

async function fetchQueue(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(copy.state.error);
  return (await res.json()) as QueueData;
}

function isQueueData(payload: QueueData | { error?: string }): payload is QueueData {
  return "pending" in payload;
}

export function BungaQueue() {
  const router = useRouter();
  const { data, error, isLoading, mutate } = useSWR("/api/admin/bunga", fetchQueue);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function review(redemptionId: string, action: "fulfill" | "cancel") {
    setBusyId(redemptionId);
    const res = await fetch("/api/admin/bunga/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ redemptionId, action }),
    });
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
      setBusyId(null);
      return;
    }
    await mutate(payload, { revalidate: false });
    router.refresh();
    toast.success(
      action === "fulfill" ? copy.bungaReview.fulfilled : copy.bungaReview.cancelled,
    );
    setBusyId(null);
  }

  if (isLoading) return <LoadingState className="text-muted-foreground" />;
  if (error || !data) return <p className="text-destructive">{copy.state.error}</p>;

  return (
    <section className="grid min-w-0 gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight text-secondary">
          {copy.bungaReview.queue}
        </h2>
        <p className="text-sm text-muted-foreground">
          {data.pending.length} {copy.shell.pending}
        </p>
      </div>

      {data.pending.length === 0 ? (
        <p className="rounded-[1.5rem] border border-dashed border-border/70 bg-muted/30 px-5 py-8 text-muted-foreground">
          {copy.bungaReview.empty}
        </p>
      ) : (
        <ul className="grid gap-3">
          {data.pending.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] bg-card px-5 py-4 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5"
            >
              <div>
                <p className="text-sm font-medium text-secondary">{item.memberName}</p>
                <h3 className="landing-display mt-1 text-3xl text-secondary leading-none!">
                  {item.voucherName}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {item.cost} {copy.home.bunga} · {phFormatDateTime(item.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  className="h-11 rounded-full px-5"
                  disabled={busyId === item.id}
                  onClick={() => review(item.id, "fulfill")}
                >
                  {copy.bungaReview.fulfill}
                </Button>
                <Button
                  variant="outline"
                  className="h-11 rounded-full px-5"
                  disabled={busyId === item.id}
                  onClick={() => review(item.id, "cancel")}
                >
                  {copy.action.cancel}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
