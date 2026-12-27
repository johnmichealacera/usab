import { db } from "@/lib/db";
import { copy } from "@/lib/copy";

export async function getCoordinatorBunga() {
  const [pending, vouchers, members] = await Promise.all([
    db.voucherRedemption.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        createdAt: true,
        user: { select: { name: true } },
        voucher: { select: { name: true, cost: true } },
      },
    }),
    db.voucher.findMany({
      orderBy: { cost: "asc" },
      select: { id: true, name: true, cost: true, stock: true, active: true },
    }),
    db.user.findMany({
      where: { role: "MEMBER", status: "ACTIVE" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const balances = await db.bungaTransaction.groupBy({
    by: ["userId"],
    where: { userId: { in: members.map((member) => member.id) } },
    _sum: { points: true },
  });
  const balanceByUser = new Map(
    balances.map((row) => [row.userId, row._sum.points ?? 0]),
  );

  return {
    pending: pending.map((row) => ({
      id: row.id,
      createdAt: row.createdAt.toISOString(),
      memberName: row.user.name,
      voucherName: row.voucher.name,
      cost: row.voucher.cost,
    })),
    vouchers,
    members: members.map((member) => ({
      id: member.id,
      name: member.name,
      balance: balanceByUser.get(member.id) ?? 0,
    })),
  };
}

export async function saveVoucher(input: {
  id?: string;
  name: string;
  cost: number;
  stock: number;
}) {
  if (input.id) {
    const existing = await db.voucher.findUnique({
      where: { id: input.id },
      select: { id: true },
    });
    if (!existing) return { error: "missing" as const };
    await db.voucher.update({
      where: { id: input.id },
      data: { name: input.name, cost: input.cost, stock: input.stock },
    });
    return { error: null };
  }

  await db.voucher.create({
    data: {
      name: input.name,
      cost: input.cost,
      stock: input.stock,
      active: true,
    },
  });
  return { error: null };
}

export async function adjustMemberBunga(input: {
  reviewerId: string;
  userId: string;
  points: number;
  reason: string;
}) {
  if (input.userId === input.reviewerId) return { error: "self" as const };

  const member = await db.user.findUnique({
    where: { id: input.userId },
    select: { id: true, role: true, status: true },
  });
  if (!member || member.status !== "ACTIVE") return { error: "missing" as const };
  if (member.role !== "MEMBER") return { error: "notMember" as const };

  const applied = await db.$transaction(async (tx) => {
    const bunga = await tx.bungaTransaction.aggregate({
      where: { userId: member.id },
      _sum: { points: true },
    });
    const balance = bunga._sum.points ?? 0;
    if (balance + input.points < 0) return false;

    await tx.bungaTransaction.create({
      data: {
        userId: member.id,
        points: input.points,
        reason: input.reason,
        sourceType: "ADMIN",
        createdById: input.reviewerId,
      },
    });
    await tx.notification.create({
      data: {
        userId: member.id,
        title: copy.bungaReview.adjustedTitle,
        body: `${input.points > 0 ? "+" : ""}${input.points}. ${input.reason}`,
      },
    });
    return true;
  });

  return applied ? { error: null } : { error: "belowZero" as const };
}

export async function reviewVoucherRedemption(input: {
  reviewerId: string;
  redemptionId: string;
  action: "fulfill" | "cancel";
}) {
  const redemption = await db.voucherRedemption.findUnique({
    where: { id: input.redemptionId },
    select: {
      id: true,
      userId: true,
      status: true,
      voucherId: true,
      voucher: { select: { name: true, cost: true } },
    },
  });

  if (!redemption) return { error: "missing" as const };
  if (redemption.status !== "PENDING") return { error: "handled" as const };

  if (input.action === "fulfill") {
    const fulfilled = await db.$transaction(async (tx) => {
      const updated = await tx.voucherRedemption.updateMany({
        where: { id: redemption.id, status: "PENDING" },
        data: { status: "FULFILLED", fulfilledById: input.reviewerId },
      });
      if (updated.count !== 1) return false;

      await tx.notification.create({
        data: {
          userId: redemption.userId,
          title: copy.bungaReview.fulfilledTitle,
          body: redemption.voucher.name,
        },
      });
      return true;
    });

    return fulfilled ? { error: null } : { error: "handled" as const };
  }

  const cancelled = await db.$transaction(async (tx) => {
    const updated = await tx.voucherRedemption.updateMany({
      where: { id: redemption.id, status: "PENDING" },
      data: { status: "CANCELLED", fulfilledById: input.reviewerId },
    });
    if (updated.count !== 1) return false;

    await tx.voucher.update({
      where: { id: redemption.voucherId },
      data: { stock: { increment: 1 } },
    });
    await tx.bungaTransaction.create({
      data: {
        userId: redemption.userId,
        points: redemption.voucher.cost,
        reason: `${copy.bunga.refundReason} ${redemption.voucher.name}`,
        sourceType: "VOUCHER",
        sourceId: redemption.id,
        createdById: input.reviewerId,
      },
    });
    await tx.notification.create({
      data: {
        userId: redemption.userId,
        title: copy.bungaReview.cancelledTitle,
        body: copy.bungaReview.cancelledBody,
      },
    });
    return true;
  });

  return cancelled ? { error: null } : { error: "handled" as const };
}
