export const PH_TIME_ZONE = "Asia/Manila";

const phDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: PH_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function phTodayIsoDate(now = new Date()) {
  return phDateFormatter.format(now);
}

export function phDateParts(now = new Date()) {
  const [year, month, day] = phTodayIsoDate(now).split("-").map(Number);
  return { year, month, day };
}

const phMonths = [
  "Ene",
  "Peb",
  "Mar",
  "Abr",
  "May",
  "Hun",
  "Hul",
  "Ago",
  "Sep",
  "Okt",
  "Nob",
  "Dis",
] as const;

function addIsoDays(iso: string, days: number) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function phAddIsoDays(iso: string, days: number) {
  return addIsoDays(iso, days);
}

export function phDaysBetween(fromIso: string, toIso: string) {
  const from = Date.parse(`${fromIso}T00:00:00Z`);
  const to = Date.parse(`${toIso}T00:00:00Z`);
  return Math.round((to - from) / 86_400_000);
}

export function phWeekBounds(now = new Date()) {
  const today = phTodayIsoDate(now);
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: PH_TIME_ZONE,
    weekday: "short",
  }).format(now);
  const fromMonday: Record<string, number> = {
    Mon: 0,
    Tue: 1,
    Wed: 2,
    Thu: 3,
    Fri: 4,
    Sat: 5,
    Sun: 6,
  };
  const startIso = addIsoDays(today, -(fromMonday[weekday] ?? 0));
  const endIso = addIsoDays(startIso, 7);
  return {
    start: new Date(`${startIso}T00:00:00+08:00`),
    end: new Date(`${endIso}T00:00:00+08:00`),
  };
}

export function phFormatDateTime(value: Date | string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: PH_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(value));
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const month = phMonths[Number(read("month")) - 1];
  return `${Number(read("day"))} ${month} ${read("year")}, ${read("hour")}:${read("minute")}`;
}
