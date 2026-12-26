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
