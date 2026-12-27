import { db } from "@/lib/db";
import { journeyLength, journeyName } from "@/lib/journey";
import { evaluateStreakFreeze } from "@/lib/streak-freeze";

async function getJourney() {
  return db.journey.findFirst({
    where: { name: journeyName },
    select: { id: true },
  });
}

async function ensureProgress(userId: string, journeyId: string) {
  return db.journeyProgress.upsert({
    where: { userId_journeyId: { userId, journeyId } },
    update: {},
    create: { userId, journeyId, currentDay: 1, qualifyingDays: 0 },
    select: { currentDay: true, qualifyingDays: true },
  });
}

export async function getMemberUswag(userId: string) {
  const freeze = await evaluateStreakFreeze(userId);
  const journey = await getJourney();
  if (!journey || !freeze) return null;

  const progress = await ensureProgress(userId, journey.id);
  const currentDay = Math.min(progress.currentDay, journeyLength);

  const [days, submissions] = await Promise.all([
    db.journeyDay.findMany({
      where: { journeyId: journey.id },
      orderBy: { dayNumber: "asc" },
      select: {
        id: true,
        dayNumber: true,
        title: true,
        instruction: true,
      },
    }),
    db.daySubmission.findMany({
      where: { userId, journeyDay: { journeyId: journey.id } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        photoUrl: true,
        note: true,
        status: true,
        reviewNote: true,
        createdAt: true,
        journeyDay: { select: { dayNumber: true, title: true } },
      },
    }),
  ]);

  const byDay = new Map(submissions.map((row) => [row.journeyDay.dayNumber, row]));
  const today = days.find((day) => day.dayNumber === currentDay) ?? null;
  const todaySubmission = byDay.get(currentDay) ?? null;

  return {
    currentDay,
    journeyLength,
    qualifyingDays: progress.qualifyingDays,
    streakDays: freeze.streakDays,
    freezeCount: freeze.freezeCount,
    today,
    todayStatus: todaySubmission?.status ?? null,
    todayNote: todaySubmission?.note ?? null,
    todayPhotoUrl: todaySubmission?.photoUrl ?? null,
    reviewNote: todaySubmission?.reviewNote ?? null,
    canSubmit:
      todaySubmission?.status !== "PENDING" && todaySubmission?.status !== "APPROVED",
    days: days.map((day) => {
      const submission = byDay.get(day.dayNumber);
      const state =
        day.dayNumber < currentDay
          ? "done"
          : day.dayNumber === currentDay
            ? "current"
            : "locked";
      return {
        dayNumber: day.dayNumber,
        title: day.title,
        state,
        submissionStatus: submission?.status ?? null,
      };
    }),
    recent: submissions.slice(0, 8).map((row) => ({
      id: row.id,
      dayNumber: row.journeyDay.dayNumber,
      title: row.journeyDay.title,
      status: row.status,
      photoUrl: row.photoUrl,
      note: row.note,
      reviewNote: row.reviewNote,
      createdAt: row.createdAt.toISOString(),
    })),
  };
}

export async function submitMemberDay(input: {
  userId: string;
  photoUrl: string;
  note: string | null;
}) {
  const journey = await getJourney();
  if (!journey) return { error: "missing" as const };

  const progress = await ensureProgress(input.userId, journey.id);
  const currentDay = Math.min(progress.currentDay, journeyLength);
  const day = await db.journeyDay.findUnique({
    where: {
      journeyId_dayNumber: { journeyId: journey.id, dayNumber: currentDay },
    },
    select: { id: true },
  });
  if (!day) return { error: "missing" as const };

  const existing = await db.daySubmission.findUnique({
    where: {
      userId_journeyDayId: { userId: input.userId, journeyDayId: day.id },
    },
    select: { status: true },
  });

  if (existing?.status === "PENDING" || existing?.status === "APPROVED") {
    return { error: "locked" as const };
  }

  await db.daySubmission.upsert({
    where: {
      userId_journeyDayId: { userId: input.userId, journeyDayId: day.id },
    },
    update: {
      photoUrl: input.photoUrl,
      note: input.note,
      status: "PENDING",
      reviewedById: null,
      reviewNote: null,
    },
    create: {
      userId: input.userId,
      journeyDayId: day.id,
      photoUrl: input.photoUrl,
      note: input.note,
      status: "PENDING",
    },
  });

  return { error: null };
}
