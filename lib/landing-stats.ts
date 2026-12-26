import { db } from "@/lib/db";

function kgTotal(value: { toNumber(): number } | null) {
  return value ? value.toNumber() : 0;
}

export async function getLandingStats() {
  const [members, qualifying, listed, confirmed, bin, bunga] = await Promise.all([
    db.user.count({
      where: { role: "MEMBER", status: "ACTIVE" },
    }),
    db.journeyProgress.aggregate({
      _sum: { qualifyingDays: true },
    }),
    db.materialBatch.aggregate({
      _sum: { weightKg: true },
    }),
    db.materialMatch.aggregate({
      _sum: { confirmedKg: true },
    }),
    db.recoveryPoint.findFirst({
      where: { mode: "PILOT" },
      orderBy: { name: "asc" },
      select: { fillPercent: true },
    }),
    db.bungaTransaction.aggregate({
      where: { points: { gt: 0 } },
      _sum: { points: true },
    }),
  ]);

  return {
    members,
    qualifyingDays: qualifying._sum.qualifyingDays ?? 0,
    kgListed: kgTotal(listed._sum.weightKg),
    kgConfirmed: kgTotal(confirmed._sum.confirmedKg),
    binFill: bin?.fillPercent ?? 0,
    bungaIssued: bunga._sum.points ?? 0,
  };
}
