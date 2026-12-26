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
