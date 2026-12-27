import { db } from "@/lib/db";
import { journeyLength, journeyName } from "@/lib/journey";
import { phTodayIsoDate, phWeekBounds } from "@/lib/ph-time";
import { evaluateStreakFreeze } from "@/lib/streak-freeze";

export async function getMemberHome(userId: string) {
  await evaluateStreakFreeze(userId);

  const [user, journey, unread, bunga] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: { name: true, streakDays: true },
    }),
    db.journey.findFirst({
      where: { name: journeyName },
      select: { id: true },
    }),
    db.notification.count({
      where: { userId, readAt: null },
    }),
    db.bungaTransaction.aggregate({
      where: { userId },
      _sum: { points: true },
    }),
  ]);

  if (!user || !journey) return null;

  const progress = await db.journeyProgress.findUnique({
    where: { userId_journeyId: { userId, journeyId: journey.id } },
    select: { currentDay: true, qualifyingDays: true },
  });

  const currentDay = Math.min(progress?.currentDay ?? 1, journeyLength);
  const qualifyingDays = progress?.qualifyingDays ?? 0;
  const week = phWeekBounds();

  const [challenge, todaySubmission, weekSubs] = await Promise.all([
    db.journeyDay.findUnique({
      where: {
        journeyId_dayNumber: { journeyId: journey.id, dayNumber: currentDay },
      },
      select: {
        dayNumber: true,
        title: true,
        instruction: true,
      },
    }),
    db.daySubmission.findFirst({
      where: {
        userId,
        journeyDay: { journeyId: journey.id, dayNumber: currentDay },
      },
      select: { status: true },
    }),
    db.daySubmission.findMany({
      where: { userId, createdAt: { gte: week.start, lt: week.end } },
      select: { createdAt: true, status: true },
    }),
  ]);

  return {
    name: user.name,
    firstName: user.name.split(" ")[0] ?? user.name,
    streakDays: user.streakDays,
    qualifyingDays,
    journeyLength,
    progressPercent: Math.round((qualifyingDays / journeyLength) * 100),
    unread,
    bunga: bunga._sum.points ?? 0,
    challenge,
    todayStatus: todaySubmission?.status ?? null,
    week: {
      acts: weekSubs.length,
      streak: user.streakDays,
      activeDays: new Set(weekSubs.map((row) => phTodayIsoDate(row.createdAt))).size,
      challengesDone: weekSubs.filter((row) => row.status === "APPROVED").length,
    },
  };
}
