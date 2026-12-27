"use client";

import { useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { LoadingState } from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy";
import { phFormatDateTime } from "@/lib/ph-time";
import { cn } from "cn";

type BungaData = {
  balance: number;
  qualifyingDays: number;
  nextMilestone: {
    label: string;
    dayThreshold: number;
    daysLeft: number;
  } | null;
  milestones: {
    code: string;
    label: string;
    dayThreshold: number;
    reached: boolean;
  }[];
  history: {
    id: string;
    points: number;
    reason: string;
    createdAt: string;
  }[];
  vouchers: {
    id: string;
    name: string;
    cost: number;
    stock: number;
    canRedeem: boolean;
  }[];
  claims: {
    id: string;
    name: string;
    cost: number;
    status: "PENDING" | "FULFILLED" | "CANCELLED";
    createdAt: string;
  }[];
};

const claimLabel = {
  PENDING: copy.bunga.waiting,
  FULFILLED: copy.bunga.fulfilled,
  CANCELLED: copy.bunga.cancelled,
} as const;

async function fetchBunga(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(copy.state.error);
  return (await res.json()) as BungaData;
}

function isBungaData(payload: BungaData | { error?: string }): payload is BungaData {
  return "balance" in payload;
}

export function BungaWallet() {
  const { data, error, isLoading, mutate } = useSWR("/api/bunga", fetchBunga);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function redeem(voucherId: string) {
    setBusyId(voucherId);
    const res = await fetch("/api/bunga/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voucherId }),
    });
    const payload = (await res.json().catch(() => null)) as
      | BungaData
      | { error?: string }
      | null;
    if (!res.ok || !payload || !isBungaData(payload)) {
      toast.error(
        payload && "error" in payload && payload.error
          ? payload.error
          : copy.state.error,
      );
      setBusyId(null);
      return;
    }
    await mutate(payload, { revalidate: false });
    toast.success(copy.bunga.redeemed);
    setBusyId(null);
  }

  if (isLoading) return <LoadingState className="text-muted-foreground" />;
  if (error || !data) return <p className="text-destructive">{copy.state.error}</p>;

  const next = data.nextMilestone;
  const progress = next
    ? Math.min(100, Math.round((data.qualifyingDays / next.dayThreshold) * 100))
    : 100;

  return (
    <div className="grid min-w-0 gap-6 *:min-w-0">
      <section className="relative overflow-hidden rounded-[2rem] bg-secondary p-6 text-white sm:p-8">
        <div
          className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-primary/20 blur-3xl"
          aria-hidden
        />
        <div className="relative grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <p className="text-sm font-medium text-primary">{copy.bunga.balance}</p>
            <p className="landing-display mt-2 text-7xl leading-none! text-primary sm:text-8xl">
              {data.balance}
            </p>
          </div>
          <div>
            <p className="text-sm text-white/70">{copy.bunga.next}</p>
            {next ? (
              <>
                <h2 className="landing-display mt-2 text-4xl leading-none! sm:text-5xl">
                  {next.label}
                </h2>
                <p className="mt-3 text-sm text-white/75">
                  {data.qualifyingDays} / {next.dayThreshold} · {next.daysLeft}{" "}
                  {copy.bunga.daysLeft}
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </>
            ) : (
              <h2 className="landing-display mt-2 text-4xl leading-none! sm:text-5xl">
                {copy.bunga.allReached}
              </h2>
            )}
          </div>
        </div>
      </section>

      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {data.milestones.map((milestone) => (
          <li
            key={milestone.code}
            className={cn(
              "rounded-[1.5rem] px-4 py-4 ring-1 ring-black/5",
              milestone.reached
                ? "bg-secondary text-white"
                : "bg-card text-secondary shadow-[0_18px_50px_rgb(13_73_55/0.06)]",
            )}
          >
            <p className="landing-display text-3xl leading-none!">
              {milestone.dayThreshold}
            </p>
            <p className="mt-2 text-sm font-medium">{milestone.label}</p>
            <p
              className={cn(
                "mt-1 text-xs",
                milestone.reached ? "text-white/70" : "text-muted-foreground",
              )}
            >
              {milestone.reached ? copy.bunga.reached : copy.home.qualifying}
            </p>
          </li>
        ))}
      </ol>

      <section className="grid gap-4">
        <h2 className="text-xl font-semibold tracking-tight text-secondary">
          {copy.bunga.vouchers}
        </h2>
        <p className="text-sm text-muted-foreground">{copy.bunga.voucherHint}</p>
        <ul className="grid gap-3 md:grid-cols-3">
          {data.vouchers.map((voucher) => (
            <li
              key={voucher.id}
              className="flex min-h-48 flex-col justify-between rounded-[1.75rem] bg-card p-5 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5"
            >
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-secondary">
                  {voucher.name}
                </h3>
                <p className="landing-display mt-3 text-4xl text-secondary leading-none!">
                  {voucher.cost}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {copy.bunga.stock}: {voucher.stock}
                </p>
              </div>
              <Button
                className="mt-4 h-11 rounded-full"
                disabled={!voucher.canRedeem || busyId === voucher.id}
                onClick={() => redeem(voucher.id)}
              >
                {copy.bunga.redeem}
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4">
        <h2 className="text-xl font-semibold tracking-tight text-secondary">
          {copy.bunga.claims}
        </h2>
        {data.claims.some((claim) => claim.status === "PENDING") ? (
          <p className="text-sm text-muted-foreground">{copy.bunga.waitingHint}</p>
        ) : null}
        {data.claims.length === 0 ? (
          <p className="rounded-[1.5rem] border border-dashed border-border/70 bg-muted/30 px-5 py-8 text-muted-foreground">
            {copy.bunga.emptyWaiting}
          </p>
        ) : (
          <ul className="grid gap-3">
            {data.claims.map((claim) => (
              <li
                key={claim.id}
                className={cn(
                  "flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] px-4 py-3 ring-1 ring-black/5",
                  claim.status === "PENDING"
                    ? "bg-secondary text-white"
                    : "bg-card text-secondary shadow-[0_18px_50px_rgb(13_73_55/0.06)]",
                )}
              >
                <div>
                  <p className="font-medium">{claim.name}</p>
                  <p
                    className={cn(
                      "text-sm",
                      claim.status === "PENDING"
                        ? "text-white/70"
                        : "text-muted-foreground",
                    )}
                  >
                    {phFormatDateTime(claim.createdAt)}
                  </p>
                </div>
                <p className="text-sm font-medium">{claimLabel[claim.status]}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-4">
        <h2 className="text-xl font-semibold tracking-tight text-secondary">
          {copy.bunga.history}
        </h2>
        {data.history.length === 0 ? (
          <p className="rounded-[1.5rem] border border-dashed border-border/70 bg-muted/30 px-5 py-8 text-muted-foreground">
            {copy.bunga.emptyHistory}
          </p>
        ) : (
          <ul className="grid gap-3">
            {data.history.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] bg-card px-4 py-3 shadow-[0_18px_50px_rgb(13_73_55/0.06)] ring-1 ring-black/5"
              >
                <div>
                  <p className="font-medium text-secondary">{row.reason}</p>
                  <p className="text-sm text-muted-foreground">
                    {phFormatDateTime(row.createdAt)}
                  </p>
                </div>
                <p className="landing-display text-3xl leading-none! text-secondary">
                  {row.points > 0 ? `+${row.points}` : row.points}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
