import { db } from "@/lib/db";
import { copy } from "@/lib/copy";
import { journeyLength, journeyName } from "@/lib/journey";
import { phTodayIsoDate } from "@/lib/ph-time";
import { evaluateStreakFreeze } from "@/lib/streak-freeze";

async function getJourney() {
  return db.journey.findFirst({
    where: { name: journeyName },
    select: { id: true },
  });
}

async function getFreezeGrantLimit() {
  const settings = await db.pilotSetting.findFirst({
    select: { freezeGrantLimit: true, defaultDayBunga: true },
  });
  return {
    freezeGrantLimit: settings?.freezeGrantLimit ?? 2,
    defaultDayBunga: settings?.defaultDayBunga ?? 10,
  };
}

function nextStreak(streakDays: number, lastQualifyingOn: Date | null) {
  const today = phTodayIsoDate();
  if (!lastQualifyingOn) return 1;
  if (phTodayIsoDate(lastQualifyingOn) === today) return Math.max(streakDays, 1);
  if (streakDays <= 0) return 1;
  return streakDays + 1;
}

const historyPageSize = 10;

export async function getCoordinatorUswagHistory(rawPage: number) {
  const journey = await getJourney();
  if (!journey) {
    return { items: [], page: 1, pages: 1, total: 0 };
  }

  const where = {
    status: { in: ["APPROVED" as const, "REJECTED" as const] },
    journeyDay: { journeyId: journey.id },
  };
  const total = await db.daySubmission.count({ where });
  const pages = Math.max(1, Math.ceil(total / historyPageSize));
  const page =
    Number.isInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, pages) : 1;

  const rows = await db.daySubmission.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    skip: (page - 1) * historyPageSize,
    take: historyPageSize,
    select: {
      id: true,
      photoUrl: true,
      note: true,
      reviewNote: true,
      status: true,
      updatedAt: true,
      user: { select: { name: true } },
      reviewedBy: { select: { name: true } },
      journeyDay: { select: { dayNumber: true, title: true } },
    },
  });

  return {
    items: rows.map((row) => ({
      id: row.id,
      photoUrl: row.photoUrl,
      note: row.note,
      reviewNote: row.reviewNote,
      status: row.status === "REJECTED" ? ("REJECTED" as const) : ("APPROVED" as const),
      reviewedAt: row.updatedAt.toISOString(),
      memberName: row.user.name,
      reviewerName: row.reviewedBy?.name ?? null,
      dayNumber: row.journeyDay.dayNumber,
      title: row.journeyDay.title,
    })),
    page,
    pages,
    total,
  };
}

export async function getCoordinatorUswag() {
  const [{ freezeGrantLimit }, journey] = await Promise.all([
    getFreezeGrantLimit(),
    getJourney(),
  ]);

  const [pending, members] = await Promise.all([
    journey
      ? db.daySubmission.findMany({
          where: {
            status: "PENDING",
            journeyDay: { journeyId: journey.id },
          },
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            photoUrl: true,
            note: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                name: true,
                freezeCount: true,
                streakDays: true,
              },
            },
            journeyDay: {
              select: {
                dayNumber: true,
                title: true,
                instruction: true,
                bungaReward: true,
              },
            },
          },
        })
      : Promise.resolve([]),
    db.user.findMany({
      where: { role: "MEMBER", status: "ACTIVE" },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        freezeCount: true,
        streakDays: true,
      },
    }),
  ]);

  return {
    freezeGrantLimit,
    pending: pending.map((row) => ({
      id: row.id,
      photoUrl: row.photoUrl,
      note: row.note,
      createdAt: row.createdAt.toISOString(),
      memberId: row.user.id,
      memberName: row.user.name,
      freezeCount: row.user.freezeCount,
      streakDays: row.user.streakDays,
      dayNumber: row.journeyDay.dayNumber,
      title: row.journeyDay.title,
      instruction: row.journeyDay.instruction,
      bungaReward: row.journeyDay.bungaReward,
    })),
    members,
  };
}

export async function reviewDaySubmission(input: {
  reviewerId: string;
  submissionId: string;
  action: "approve" | "reject";
  reviewNote: string | null;
}) {
  const submission = await db.daySubmission.findUnique({
    where: { id: input.submissionId },
    select: {
      id: true,
      userId: true,
      status: true,
      journeyDay: {
        select: {
          id: true,
          journeyId: true,
          dayNumber: true,
          bungaReward: true,
        },
      },
    },
  });

  if (!submission) return { error: "missing" as const };
  if (submission.status !== "PENDING") return { error: "reviewed" as const };

  if (input.action === "reject") {
    const reviewNote = input.reviewNote;
    if (!reviewNote) return { error: "feedback" as const };

    const rejected = await db.$transaction(async (tx) => {
      const updated = await tx.daySubmission.updateMany({
        where: { id: submission.id, status: "PENDING" },
        data: {
          status: "REJECTED",
          reviewedById: input.reviewerId,
          reviewNote,
        },
      });
      if (updated.count !== 1) return false;

      await tx.notification.create({
        data: {
          userId: submission.userId,
          title: copy.uswagReview.rejectedTitle,
          body: reviewNote,
        },
      });
      return true;
    });

    return rejected ? { error: null } : { error: "reviewed" as const };
  }

  await evaluateStreakFreeze(submission.userId);
  const [{ defaultDayBunga }, member, progress] = await Promise.all([
    getFreezeGrantLimit(),
    db.user.findUnique({
      where: { id: submission.userId },
      select: { streakDays: true, lastQualifyingOn: true },
    }),
    db.journeyProgress.findUnique({
      where: {
        userId_journeyId: {
          userId: submission.userId,
          journeyId: submission.journeyDay.journeyId,
        },
      },
      select: { currentDay: true, qualifyingDays: true },
    }),
  ]);

  if (!member || !progress) return { error: "missing" as const };
  if (progress.currentDay !== submission.journeyDay.dayNumber) {
    return { error: "reviewed" as const };
  }

  const points = submission.journeyDay.bungaReward || defaultDayBunga;
  const todayStart = new Date(`${phTodayIsoDate()}T08:00:00+08:00`);
  const streakDays = nextStreak(member.streakDays, member.lastQualifyingOn);
  const nextDay = Math.min(progress.currentDay + 1, journeyLength + 1);

  const approved = await db.$transaction(async (tx) => {
    const updated = await tx.daySubmission.updateMany({
      where: { id: submission.id, status: "PENDING" },
      data: {
        status: "APPROVED",
        reviewedById: input.reviewerId,
        reviewNote: null,
      },
    });
    if (updated.count !== 1) return false;

    const existingBunga = await tx.bungaTransaction.findFirst({
      where: {
        userId: submission.userId,
        sourceType: "DAY",
        sourceId: submission.journeyDay.id,
      },
      select: { id: true },
    });
    if (!existingBunga) {
      await tx.bungaTransaction.create({
        data: {
          userId: submission.userId,
          points,
          reason: copy.uswagReview.bungaReason,
          sourceType: "DAY",
          sourceId: submission.journeyDay.id,
          createdById: input.reviewerId,
        },
      });
    }

    await tx.journeyProgress.update({
      where: {
        userId_journeyId: {
          userId: submission.userId,
          journeyId: submission.journeyDay.journeyId,
        },
      },
      data: {
        qualifyingDays: progress.qualifyingDays + 1,
        currentDay: nextDay,
      },
    });

    await tx.user.update({
      where: { id: submission.userId },
      data: {
        streakDays,
        lastQualifyingOn: todayStart,
      },
    });

    await tx.notification.create({
      data: {
        userId: submission.userId,
        title: copy.uswagReview.approvedTitle,
        body: `${copy.home.day} ${submission.journeyDay.dayNumber}. ${copy.uswagReview.approvedBody} ${points} ${copy.home.bunga}.`,
      },
    });

    return true;
  });

  return approved ? { error: null } : { error: "reviewed" as const };
}

export async function grantMemberFreeze(userId: string) {
  const [{ freezeGrantLimit }, member] = await Promise.all([
    getFreezeGrantLimit(),
    db.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true, freezeCount: true },
    }),
  ]);

  if (!member || member.role !== "MEMBER" || member.status !== "ACTIVE") {
    return { error: "missing" as const };
  }
  if (member.freezeCount >= freezeGrantLimit) {
    return { error: "limit" as const };
  }

  const freezeCount = member.freezeCount + 1;
  const granted = await db.$transaction(async (tx) => {
    const updated = await tx.user.updateMany({
      where: {
        id: member.id,
        freezeCount: { lt: freezeGrantLimit },
      },
      data: { freezeCount: { increment: 1 } },
    });
    if (updated.count !== 1) return false;

    await tx.notification.create({
      data: {
        userId: member.id,
        title: copy.uswagReview.freezeTitle,
        body: `${copy.uswagReview.freezeBody} ${freezeCount}.`,
      },
    });
    return true;
  });

  return granted ? { error: null } : { error: "limit" as const };
}
