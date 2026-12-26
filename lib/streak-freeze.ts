import { db } from "@/lib/db";
import { phAddIsoDays, phDaysBetween, phTodayIsoDate } from "@/lib/ph-time";

export async function evaluateStreakFreeze(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { streakDays: true, freezeCount: true, lastQualifyingOn: true },
  });

  if (!user?.lastQualifyingOn) return user;

  const today = phTodayIsoDate();
  const last = phTodayIsoDate(user.lastQualifyingOn);
  const missed = phDaysBetween(last, today) - 1;

  if (missed <= 0) return user;

  const yesterday = new Date(`${phAddIsoDays(today, -1)}T08:00:00+08:00`);

  if (user.freezeCount >= missed) {
    return db.user.update({
      where: { id: userId },
      data: {
        freezeCount: user.freezeCount - missed,
        lastQualifyingOn: yesterday,
      },
      select: { streakDays: true, freezeCount: true, lastQualifyingOn: true },
    });
  }

  return db.user.update({
    where: { id: userId },
    data: { streakDays: 0 },
    select: { streakDays: true, freezeCount: true, lastQualifyingOn: true },
  });
}
