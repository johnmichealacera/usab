"use client";

import { toast } from "sonner";
import useSWR from "swr";
import { LoadingState } from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy";
import { phFormatDateTime } from "@/lib/ph-time";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
};

type PulseItem = {
  id: string;
  title: string;
  body: string;
  kind: "STREAK" | "CLEANUP" | "RECOVERY" | "NOTICE";
  publishedAt: string;
  authorName: string | null;
  recognitionHidden: boolean;
};

const kindLabel = {
  STREAK: copy.pagpukaw.streak,
  CLEANUP: copy.pagpukaw.cleanup,
  RECOVERY: copy.pagpukaw.recovery,
  NOTICE: copy.pagpukaw.notice,
} as const;

async function fetchJson<T>(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(copy.state.error);
  return (await res.json()) as T;
}

export function PagpukawFeed() {
  const notifications = useSWR("/api/notifications", fetchJson<{
    unread: number;
    notifications: NotificationItem[];
  }>);
  const pulse = useSWR("/api/pulse", fetchJson<PulseItem[]>);

  async function markRead(id: string) {
    const res = await fetch(`/api/notifications/${id}`, { method: "PATCH" });
    if (!res.ok) {
      toast.error(copy.state.error);
      return;
    }
    await notifications.mutate();
  }

  async function markAllRead() {
    const res = await fetch("/api/notifications/read-all", { method: "POST" });
    if (!res.ok) {
      toast.error(copy.state.error);
      return;
    }
    await notifications.mutate();
  }

  if (notifications.isLoading || pulse.isLoading) {
    return <LoadingState className="text-muted-foreground" />;
  }

  if (notifications.error || pulse.error || !notifications.data || !pulse.data) {
    return <p className="text-destructive">{copy.state.error}</p>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="grid gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-secondary">
              {copy.pagpukaw.notifications}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {notifications.data.unread} {copy.pagpukaw.unread}
            </p>
          </div>
          {notifications.data.unread > 0 ? (
            <Button type="button" variant="outline" className="h-10 rounded-full" onClick={markAllRead}>
              {copy.pagpukaw.markAllRead}
            </Button>
          ) : null}
        </div>
        {notifications.data.notifications.length === 0 ? (
          <p className="rounded-[1.5rem] border border-dashed border-border/70 bg-muted/30 px-5 py-8 text-muted-foreground">
            {copy.pagpukaw.emptyNotifications}
          </p>
        ) : (
          notifications.data.notifications.map((item) => (
            <article
              key={item.id}
              className="rounded-[1.5rem] bg-card p-5 shadow-[0_18px_50px_rgb(13_73_55/0.06)] ring-1 ring-black/5"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-secondary">{item.title}</h3>
                {!item.readAt ? (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                    {copy.pagpukaw.unread}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-muted-foreground">{item.body}</p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">{phFormatDateTime(item.createdAt)}</p>
                {!item.readAt ? (
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-9 rounded-full"
                    onClick={() => markRead(item.id)}
                  >
                    {copy.pagpukaw.markRead}
                  </Button>
                ) : null}
              </div>
            </article>
          ))
        )}
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl font-semibold tracking-tight text-secondary">
          {copy.pagpukaw.pulse}
        </h2>
        {pulse.data.length === 0 ? (
          <p className="rounded-[1.5rem] border border-dashed border-border/70 bg-muted/30 px-5 py-8 text-muted-foreground">
            {copy.pagpukaw.emptyPulse}
          </p>
        ) : (
          pulse.data.map((post) => (
            <article
              key={post.id}
              className="rounded-[1.5rem] bg-card p-5 shadow-[0_18px_50px_rgb(13_73_55/0.06)] ring-1 ring-black/5"
            >
              <p className="text-sm font-medium text-secondary">{kindLabel[post.kind]}</p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight">{post.title}</h3>
              <p className="mt-2 text-muted-foreground">{post.body}</p>
              <p className="mt-4 text-xs text-muted-foreground">
                {post.recognitionHidden
                  ? copy.pagpukaw.hiddenRecognition
                  : (post.authorName ?? copy.brand.name)}
                {" · "}
                {phFormatDateTime(post.publishedAt)}
              </p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
