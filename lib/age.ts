import { phDateParts } from "@/lib/ph-time";

function dateParts(date: Date) {
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
}

function isLeapYear(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function parseBirthDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00.000Z`);
}

export function isUnder18(birthDate: Date, today = new Date()) {
  const birth = dateParts(birthDate);
  const now = phDateParts(today);
  const adultYear = birth.year + 18;
  const adultMonth = birth.month;
  let adultDay = birth.day;

  if (birth.month === 2 && birth.day === 29 && !isLeapYear(adultYear)) {
    adultDay = 28;
  }

  if (now.year !== adultYear) return now.year < adultYear;
  if (now.month !== adultMonth) return now.month < adultMonth;
  return now.day < adultDay;
}
