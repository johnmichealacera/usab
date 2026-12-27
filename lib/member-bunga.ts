import { db } from "@/lib/db";
import { copy } from "@/lib/copy";
import { journeyName } from "@/lib/journey";

const historyLimit = 20;

const milestoneLabels = {
  NAGBUGSOD: copy.milestone.nagbugsod,
  NAGPADAYON: copy.milestone.nagpadayon,
  NAANDAN: copy.milestone.naandan,
  CHALLENGE_COMPLETE: copy.milestone.challengeComplete,
  FULL_JOURNEY: copy.milestone.fullJourney,
} as const;

function milestoneLabel(code: string, fallback: string) {
  return code in milestoneLabels
    ? milestoneLabels[code as keyof typeof milestoneLabels]
    : fallback;
}

async function getBalance(userId: string) {
  const bunga = await db.bungaTransaction.aggregate({
    where: { userId },
    _sum: { points: true },
  });
  return bunga._sum.points ?? 0;
}

async function getQualifyingDays(userId: string) {
  const journey = await db.journey.findFirst({
    where: { name: journeyName },
    select: { id: true },
  });
  if (!journey) return 0;

  const progress = await db.journeyProgress.findUnique({
    where: { userId_journeyId: { userId, journeyId: journey.id } },
    select: { qualifyingDays: true },
  });
  return progress?.qualifyingDays ?? 0;
}

export async function getMemberBunga(userId: string) {
  const [balance, qualifyingDays, milestones, history, vouchers, claims] =
    await Promise.all([
      getBalance(userId),
      getQualifyingDays(userId),
      db.bungaMilestone.findMany({
        orderBy: { dayThreshold: "asc" },
        select: { code: true, dayThreshold: true, label: true },
      }),
      db.bungaTransaction.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: historyLimit,
        select: {
          id: true,
          points: true,
          reason: true,
          createdAt: true,
        },
      }),
      db.voucher.findMany({
        where: { active: true },
        orderBy: { cost: "asc" },
        select: { id: true, name: true, cost: true, stock: true },
      }),
      db.voucherRedemption.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          status: true,
          createdAt: true,
          voucher: { select: { name: true, cost: true } },
        },
      }),
    ]);

  const track = milestones.map((milestone) => ({
    code: milestone.code,
    label: milestoneLabel(milestone.code, milestone.label),
    dayThreshold: milestone.dayThreshold,
    reached: qualifyingDays >= milestone.dayThreshold,
  }));
  const next = track.find((milestone) => !milestone.reached) ?? null;

  return {
    balance,
    qualifyingDays,
    nextMilestone: next
      ? {
          label: next.label,
          dayThreshold: next.dayThreshold,
          daysLeft: next.dayThreshold - qualifyingDays,
        }
      : null,
    milestones: track,
    history: history.map((row) => ({
      id: row.id,
      points: row.points,
      reason: row.reason,
      createdAt: row.createdAt.toISOString(),
    })),
    vouchers: vouchers.map((voucher) => ({
      ...voucher,
      canRedeem: voucher.stock > 0 && balance >= voucher.cost,
    })),
    claims: claims.map((claim) => ({
      id: claim.id,
      name: claim.voucher.name,
      cost: claim.voucher.cost,
      status: claim.status,
      createdAt: claim.createdAt.toISOString(),
    })),
  };
}

export async function redeemMemberVoucher(userId: string, voucherId: string) {
  return db.$transaction(async (tx) => {
    const voucher = await tx.voucher.findFirst({
      where: { id: voucherId, active: true },
      select: { id: true, name: true, cost: true, stock: true },
    });
    if (!voucher) return { error: "missing" as const };
    if (voucher.stock <= 0) return { error: "stock" as const };

    const bunga = await tx.bungaTransaction.aggregate({
      where: { userId },
      _sum: { points: true },
    });
    const balance = bunga._sum.points ?? 0;
    if (balance < voucher.cost) return { error: "balance" as const };

    const stocked = await tx.voucher.updateMany({
      where: { id: voucher.id, active: true, stock: { gt: 0 } },
      data: { stock: { decrement: 1 } },
    });
    if (stocked.count !== 1) return { error: "stock" as const };

    const redemption = await tx.voucherRedemption.create({
      data: {
        userId,
        voucherId: voucher.id,
        status: "PENDING",
      },
      select: { id: true },
    });

    await tx.bungaTransaction.create({
      data: {
        userId,
        points: -voucher.cost,
        reason: `${copy.bunga.redeemReason} ${voucher.name}`,
        sourceType: "VOUCHER",
        sourceId: redemption.id,
      },
    });

    return { error: null };
  });
}
