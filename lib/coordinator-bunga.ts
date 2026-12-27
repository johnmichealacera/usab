import { db } from "@/lib/db";
import { copy } from "@/lib/copy";

export async function getCoordinatorBunga() {
  const pending = await db.voucherRedemption.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      createdAt: true,
      user: { select: { name: true } },
      voucher: { select: { name: true, cost: true } },
    },
  });

  return {
    pending: pending.map((row) => ({
      id: row.id,
      createdAt: row.createdAt.toISOString(),
      memberName: row.user.name,
      voucherName: row.voucher.name,
      cost: row.voucher.cost,
    })),
  };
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
