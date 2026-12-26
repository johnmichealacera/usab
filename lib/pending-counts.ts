import { db } from "@/lib/db";

export async function getPendingCounts() {
  const [uswag, pagIla, merkado, bunga, duyog, consent] = await Promise.all([
    db.daySubmission.count({ where: { status: "PENDING" } }),
    db.pagIlaReport.count({ where: { status: "PENDING" } }),
    db.materialBatch.count({ where: { status: "LISTED" } }),
    db.voucherRedemption.count({ where: { status: "PENDING" } }),
    db.duyogInterest.count({ where: { status: "PENDING" } }),
    db.user.count({ where: { consentStatus: "PENDING" } }),
  ]);

  return { uswag, pagIla, merkado, bunga, duyog, consent };
}

export async function getPartnerOpenRequests(partnerId: string) {
  return db.materialRequest.count({
    where: { partnerId, status: "OPEN" },
  });
}
