import Link from "next/link";
import { Suspense } from "react";
import {
  Gift,
  Handshake,
  Leaf,
  MapPin,
  Megaphone,
  Recycle,
  Repeat,
  ScanLine,
} from "lucide-react";
import { LoadingState } from "@/components/loading-state";
import { buttonVariants } from "@/components/ui/button";
import { copy } from "@/lib/copy";
import { getLandingStats } from "@/lib/landing-stats";
import { cn } from "cn";

const problems = [
  copy.landing.problemHabit,
  copy.landing.problemUnsorted,
  copy.landing.problemUnmanaged,
  copy.landing.problemInconsistent,
] as const;

const loopSteps = [
  { name: copy.loop.act, hint: copy.landing.loopActHint },
  { name: copy.loop.track, hint: copy.landing.loopTrackHint },
  { name: copy.loop.recover, hint: copy.landing.loopRecoverHint },
  { name: copy.loop.repeat, hint: copy.landing.loopRepeatHint },
] as const;

const supportModules = [
  { name: copy.module.bunga, hint: copy.moduleHint.bunga, icon: Gift },
  { name: copy.module.pagpukaw, hint: copy.moduleHint.pagpukaw, icon: Megaphone },
  { name: copy.module.duyog, hint: copy.moduleHint.duyog, icon: Handshake },
] as const;

function formatKg(value: number) {
  return value.toFixed(2);
}

function LandingActions({ tone }: { tone: "dark" | "lime" }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
      <Link
        href="/sign-up"
        className={cn(
          buttonVariants({
            variant: tone === "lime" ? "secondary" : "default",
          }),
          "h-12 rounded-full px-7 text-base",
        )}
      >
        {copy.nav.signUp}
      </Link>
      <Link
        href="/sign-in"
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-12 rounded-full px-7 text-base",
          tone === "dark" &&
            "border-white/35 bg-transparent text-white hover:bg-white/10 hover:text-white",
          tone === "lime" &&
            "border-secondary/30 bg-transparent text-secondary hover:bg-secondary/10 hover:text-secondary",
        )}
      >
        {copy.nav.signIn}
      </Link>
    </div>
  );
}

async function loadStats() {
  try {
    return await getLandingStats();
  } catch {
    return null;
  }
}

async function PilotStrip() {
  const stats = await loadStats();

  if (!stats) {
    return <p className="text-sm text-destructive">{copy.state.error}</p>;
  }

  const items = [
    { label: copy.landing.members, value: String(stats.members) },
    { label: copy.landing.kgListed, value: `${formatKg(stats.kgListed)} kg` },
    { label: copy.landing.binFill, value: `${stats.binFill}%` },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-[1.5rem] bg-card px-5 py-5 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5"
        >
          <p className="landing-display text-4xl text-secondary sm:text-5xl">
            {item.value}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

async function CoreStages() {
  const stats = await loadStats();
  const fill = stats?.binFill ?? 0;
  const listed = stats ? formatKg(stats.kgListed) : "0.00";
  const confirmed = stats ? formatKg(stats.kgConfirmed) : "0.00";
  const qualifyingDays = stats?.qualifyingDays ?? 0;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <article className="flex min-h-80 flex-col justify-between rounded-[2rem] bg-secondary p-7 text-white sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Repeat className="size-5" aria-hidden />
          </span>
          <p className="landing-display text-4xl text-primary sm:text-5xl">
            {copy.landing.journeyDays}
          </p>
        </div>
        <div>
          <h3 className="text-4xl font-semibold tracking-tight">{copy.module.uswag}</h3>
          <p className="mt-2 max-w-sm text-lg text-white/75">{copy.moduleHint.uswag}</p>
          <p className="mt-6 text-sm text-white/65">
            {qualifyingDays} {copy.landing.qualifyingDays}
          </p>
        </div>
      </article>
      <article className="flex min-h-80 flex-col justify-between rounded-[2rem] bg-card p-7 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5 sm:p-8">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <ScanLine className="size-5" aria-hidden />
        </span>
        <div>
          <h3 className="text-4xl font-semibold tracking-tight text-secondary">
            {copy.module.pagIla}
          </h3>
          <p className="mt-2 max-w-sm text-lg text-muted-foreground">
            {copy.moduleHint.pagIla}
          </p>
          <ol className="mt-6 grid gap-2">
            {[copy.action.scan, copy.preview.sortItRight, copy.module.agihan].map(
              (step, index) => (
                <li
                  key={step}
                  className="flex items-center gap-3 rounded-2xl bg-muted px-4 py-3 text-sm font-medium text-secondary"
                >
                  <span className="landing-display text-lg text-secondary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {step}
                </li>
              ),
            )}
          </ol>
        </div>
      </article>
      <article className="flex min-h-80 flex-col justify-between rounded-[2rem] bg-card p-7 shadow-[0_18px_50px_rgb(13_73_55/0.08)] ring-1 ring-black/5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-secondary">
            <MapPin className="size-5" aria-hidden />
          </span>
          <p className="landing-display text-4xl text-secondary sm:text-5xl">{fill}%</p>
        </div>
        <div>
          <h3 className="text-4xl font-semibold tracking-tight text-secondary">
            {copy.module.agihan}
          </h3>
          <p className="mt-2 max-w-sm text-lg text-muted-foreground">
            {copy.moduleHint.agihan}
          </p>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.min(fill, 100)}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{copy.brand.smartUsabin}</p>
        </div>
      </article>
      <article className="flex min-h-80 flex-col justify-between rounded-[2rem] bg-secondary p-7 text-white sm:p-8">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Recycle className="size-5" aria-hidden />
        </span>
        <div>
          <h3 className="text-4xl font-semibold tracking-tight">{copy.module.merkado}</h3>
          <p className="mt-2 max-w-sm text-lg text-white/75">{copy.moduleHint.merkado}</p>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <p className="landing-display text-3xl text-primary">{listed}</p>
              <p className="mt-1 text-sm text-white/65">{copy.landing.kgListed}</p>
            </div>
            <div>
              <p className="landing-display text-3xl text-primary">{confirmed}</p>
              <p className="mt-1 text-sm text-white/65">{copy.landing.kgConfirmed}</p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

async function LandingStats() {
  const stats = await loadStats();

  if (!stats) {
    return <p className="text-sm text-destructive">{copy.state.error}</p>;
  }

  const items = [
    { label: copy.landing.members, value: String(stats.members) },
    { label: copy.landing.qualifyingDays, value: String(stats.qualifyingDays) },
    { label: copy.landing.kgListed, value: formatKg(stats.kgListed) },
    { label: copy.landing.kgConfirmed, value: formatKg(stats.kgConfirmed) },
    { label: copy.landing.binFill, value: `${stats.binFill}%` },
    { label: copy.landing.bungaIssued, value: String(stats.bungaIssued) },
  ];

  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="border-t border-white/15 pt-5">
          <p className="landing-display text-6xl text-primary sm:text-7xl">{item.value}</p>
          <p className="mt-3 text-sm text-white/70">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <div className="flex min-h-full flex-1 flex-col overflow-x-hidden bg-background">
      <section className="relative isolate overflow-hidden bg-secondary text-white">
        <div
          className="pointer-events-none absolute left-1/2 top-24 size-144 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl"
          aria-hidden
        />
        <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Leaf className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-lg font-semibold tracking-tight">{copy.brand.name}</p>
              <p className="hidden text-xs text-white/65 sm:block">{copy.brand.tagline}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/sign-in"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "h-11 rounded-full px-4 text-white hover:bg-white/10 hover:text-white",
              )}
            >
              {copy.nav.signIn}
            </Link>
            <Link
              href="/sign-up"
              className={cn(buttonVariants(), "h-11 rounded-full px-4")}
            >
              {copy.nav.signUp}
            </Link>
          </div>
        </header>
        <div className="relative z-10 mx-auto flex min-h-[78svh] w-full max-w-5xl flex-col items-center justify-center px-4 pb-28 pt-10 text-center sm:px-6 lg:px-8">
          <div className="landing-rise grid justify-items-center gap-6">
            <p className="text-sm font-medium text-primary">{copy.landing.place}</p>
            <h1 className="landing-display text-[clamp(3.4rem,11vw,7.4rem)] text-balance">
              <span className="block">Sugdan natos</span>
              <span className="block text-primary">pag-Usab.</span>
            </h1>
            <p className="max-w-xl text-lg text-white/75 sm:text-xl">{copy.brand.promise}</p>
            <LandingActions tone="dark" />
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-16 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="landing-rise-late rounded-[2rem] bg-background/90 p-3 shadow-[0_24px_80px_rgb(13_73_55/0.16)] ring-1 ring-black/5 backdrop-blur-sm sm:p-4">
          <Suspense
            fallback={<LoadingState className="p-6 text-muted-foreground" />}
          >
            <PilotStrip />
          </Suspense>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-20 px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <section className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16">
          <div className="grid gap-4">
            <h2 className="landing-display text-5xl sm:text-6xl">{copy.landing.problemTitle}</h2>
            <p className="max-w-md text-xl text-secondary">{copy.landing.problemLead}</p>
          </div>
          <div>
            {problems.map((problem) => (
              <p
                key={problem}
                className="border-t border-border py-5 text-2xl font-medium tracking-tight"
              >
                {problem}
              </p>
            ))}
          </div>
        </section>

        <section className="grid gap-8">
          <div className="grid max-w-2xl gap-3">
            <h2 className="landing-display text-5xl sm:text-6xl">{copy.landing.loopTitle}</h2>
            <p className="text-lg text-muted-foreground">{copy.landing.loopLead}</p>
          </div>
          <div className="relative grid gap-4 md:grid-cols-4">
            <div
              className="pointer-events-none absolute top-12 right-10 left-10 hidden h-0.5 bg-primary md:block"
              aria-hidden
            />
            {loopSteps.map((step, index) => (
              <div
                key={step.name}
                className="relative rounded-[1.75rem] bg-card p-6 shadow-[0_18px_50px_rgb(13_73_55/0.06)] ring-1 ring-black/5"
              >
                <span className="relative z-10 flex size-12 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-5 text-3xl font-semibold tracking-tight text-secondary">
                  {step.name}
                </h3>
                <p className="mt-2 text-muted-foreground">{step.hint}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-8">
          <div className="grid max-w-2xl gap-3">
            <h2 className="landing-display text-5xl sm:text-6xl">
              {copy.landing.modulesTitle}
            </h2>
            <p className="text-lg text-muted-foreground">{copy.landing.modulesLead}</p>
          </div>
          <Suspense
            fallback={<LoadingState className="text-muted-foreground" />}
          >
            <CoreStages />
          </Suspense>
          <div className="grid gap-4 md:grid-cols-3">
            {supportModules.map((module) => (
              <article
                key={module.name}
                className="rounded-[1.75rem] bg-card p-6 shadow-[0_18px_50px_rgb(13_73_55/0.06)] ring-1 ring-black/5"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-muted text-secondary">
                  <module.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-2xl font-semibold tracking-tight text-secondary">
                  {module.name}
                </h3>
                <p className="mt-2 text-muted-foreground">{module.hint}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <section className="bg-secondary text-white">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid max-w-2xl gap-3">
            <h2 className="landing-display text-5xl sm:text-6xl">{copy.landing.impactTitle}</h2>
            <p className="text-lg text-white/70">{copy.landing.impactLead}</p>
          </div>
          <Suspense fallback={<LoadingState className="text-white/70" />}>
            <LandingStats />
          </Suspense>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-16 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:px-8 lg:py-20">
          <div className="grid gap-4">
            <h2 className="landing-display max-w-3xl text-5xl text-balance sm:text-7xl">
              {copy.brand.tagline}
            </h2>
            <p className="max-w-xl text-lg">{copy.brand.promise}</p>
          </div>
          <LandingActions tone="lime" />
        </div>
      </section>

      <footer className="bg-secondary text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-8 sm:px-6 lg:px-8">
          <p className="font-semibold">{copy.brand.name}</p>
          <p className="text-sm text-white/65">{copy.brand.tagline}</p>
        </div>
      </footer>
    </div>
  );
}
