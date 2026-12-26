import Link from "next/link";
import { Bell, Flame, Sprout } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { copy } from "@/lib/copy";
import { getMemberHome } from "@/lib/member-home";
import { cn } from "cn";

function ProgressRing({ percent }: { percent: number }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(percent, 100) / 100) * circumference;

  return (
    <svg viewBox="0 0 128 128" className="size-28 sm:size-32" aria-hidden>
      <circle
        cx="64"
        cy="64"
        r={radius}
        fill="none"
        stroke="rgb(255 255 255 / 0.16)"
        strokeWidth="10"
      />
      <circle
        cx="64"
        cy="64"
        r={radius}
        fill="none"
        stroke="var(--usab-lime)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 64 64)"
      />
    </svg>
  );
}

function StatCell({
  href,
  icon: Icon,
  value,
  label,
}: {
  href?: string;
  icon: typeof Flame;
  value: number;
  label: string;
}) {
  const body = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-muted text-secondary">
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="landing-display block text-4xl text-secondary leading-none!">
          {value}
        </span>
        <span className="mt-1 block text-sm leading-snug text-muted-foreground">
          {label}
        </span>
      </span>
    </>
  );

  const className = "flex flex-col items-start gap-2 px-3 py-4 sm:px-4";

  if (href) {
    return (
      <Link href={href} className={cn(className, "focus-visible:bg-muted/60")}>
        {body}
      </Link>
    );
  }

  return <div className={className}>{body}</div>;
}

export async function MemberHome({ userId }: { userId: string }) {
  const home = await getMemberHome(userId);

  if (!home) {
    return <p className="text-muted-foreground">{copy.home.noJourney}</p>;
  }

  const startLabel =
    home.todayStatus === "PENDING"
      ? copy.home.waiting
      : home.todayStatus === "REJECTED"
        ? copy.home.retry
        : home.todayStatus === "APPROVED"
          ? copy.home.continueUswag
          : copy.home.start;

  const weekItems = [
    { label: copy.home.acts, value: home.week.acts },
    { label: copy.pagpukaw.streak, value: home.week.streak },
    { label: copy.home.activeDays, value: home.week.activeDays },
    { label: copy.milestone.challengeComplete, value: home.week.challengesDone },
  ];

  return (
    <div className="grid gap-6">
      <section className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(24rem,1.1fr)] xl:items-end">
        <div>
          <p className="text-base text-secondary sm:text-lg">{copy.greeting.morning}</p>
          <h1 className="landing-display mt-1 text-5xl text-secondary leading-none! sm:text-6xl">
            {home.firstName}
          </h1>
          <p className="mt-3 max-w-md text-lg text-muted-foreground sm:text-xl">
            {copy.greeting.todayPrompt}
          </p>
        </div>
        <div className="grid grid-cols-3 divide-x divide-border/70 overflow-hidden rounded-[1.75rem] bg-card shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5">
          <StatCell
            icon={Flame}
            value={home.streakDays}
            label={copy.home.streak}
          />
          <StatCell icon={Sprout} value={home.bunga} label={copy.home.bunga} />
          <StatCell
            href="/pagpukaw"
            icon={Bell}
            value={home.unread}
            label={copy.home.updates}
          />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(16rem,0.65fr)]">
        <article className="relative overflow-hidden rounded-[2rem] bg-secondary p-6 text-white sm:p-7">
          <div
            className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-primary/20 blur-3xl"
            aria-hidden
          />
          <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-sm font-medium text-primary">{copy.home.today}</p>
              <p className="mt-2 text-sm text-white/70">
                {copy.home.day} {home.challenge?.dayNumber ?? 1} {copy.home.ofJourney}
              </p>
              <h2 className="landing-display mt-2 text-4xl leading-none! sm:text-5xl">
                {home.challenge?.title ?? copy.module.uswag}
              </h2>
              <p className="mt-3 max-w-lg text-base text-white/75 sm:text-lg">
                {home.challenge?.instruction ?? copy.moduleHint.uswag}
              </p>
              <div className="mt-5">
                <Link
                  href="/uswag"
                  className={cn(buttonVariants(), "h-12 rounded-full px-6 text-base")}
                >
                  {startLabel}
                </Link>
              </div>
            </div>
            <div className="relative mx-auto grid place-items-center">
              <ProgressRing percent={home.progressPercent} />
              <div className="absolute text-center">
                <p className="landing-display text-3xl text-primary leading-none! sm:text-4xl">
                  {home.progressPercent}%
                </p>
                <p className="mt-1 text-xs text-white/70">{copy.home.progress}</p>
              </div>
            </div>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-[2rem] bg-card p-6 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5">
          <div>
            <p className="text-sm text-muted-foreground">{copy.home.qualifying}</p>
            <p className="landing-display mt-2 text-6xl text-secondary leading-none!">
              {home.qualifyingDays}
              <span className="text-3xl text-muted-foreground">
                {" "}
                / {home.journeyLength}
              </span>
            </p>
          </div>
          <div className="mt-6">
            <div className="h-3 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.min(home.progressPercent, 100)}%` }}
              />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {home.progressPercent}% {copy.home.progress}
            </p>
            {home.todayStatus === "PENDING" ? (
              <p className="mt-3 text-sm font-medium text-secondary">
                {copy.home.waiting}
              </p>
            ) : (
              <p className="mt-3 text-sm font-medium text-secondary">{copy.home.ready}</p>
            )}
            <Link
              href="/uswag"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "mt-4 h-12 w-full rounded-full border-secondary/20 px-6 text-base text-secondary",
              )}
            >
              {copy.home.continueUswag}
            </Link>
          </div>
        </article>
      </section>

      <section className="grid gap-3">
        <h2 className="text-xl font-semibold tracking-tight text-secondary sm:text-2xl">
          {copy.home.thisWeek}
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {weekItems.map((item) => (
            <article
              key={item.label}
              className="rounded-[1.5rem] bg-card px-5 py-4 shadow-[0_18px_50px_rgb(13_73_55/0.06)] ring-1 ring-black/5"
            >
              <p className="landing-display text-4xl text-secondary leading-none!">
                {item.value}
              </p>
              <p className="mt-2 text-sm leading-snug text-muted-foreground">
                {item.label}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
