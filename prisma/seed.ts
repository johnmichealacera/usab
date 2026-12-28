import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";
import { PrismaClient } from "../generated/prisma/client";
import { journeyLength, journeyName, previousJourneyName } from "../lib/journey";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DIRECT_URL or DATABASE_URL is not set");
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const demoPassword = "usab1234";
const photoUrl = "/seed/placeholder.jpg";

const journeyDays: { title: string; instruction: string }[] = [
  {
    title: "Sugdi ang adlaw",
    instruction: "Kuhaa og litrato ang imong unang gamay nga buhat sa USAB.",
  },
  {
    title: "Hiposa ang basura",
    instruction: "Hiposa ang basura sa imong lugar ug kuhaa og litrato.",
  },
  {
    title: "Hugasi ang sudlanan",
    instruction: "Hugasi ang walay sulod nga botelya o sudlanan sa dili pa tipigan.",
  },
  {
    title: "Ibulag ang basa ug uga",
    instruction: "Ibulag ang basa nga basura ug ang uga nga materyales.",
  },
  {
    title: "Gamita pag-usab",
    instruction: "Gamita pag-usab ang sudlanan imbis ilabay dayon.",
  },
  {
    title: "I-scan ang butang",
    instruction: "I-scan ang usa ka butang sa Pag-ila ug basaha ang agihan.",
  },
  {
    title: "Dad-a sa saktong lugar",
    instruction: "Dad-a ang nalain nga materyales sa hustong tagoanan.",
  },
  {
    title: "Tabangi ang panimalay",
    instruction: "Tabangi ang panimalay sa paghipos ug paglain sa basura.",
  },
  {
    title: "Limpyohi ang palibot",
    instruction: "Limpyohi ang gamay nga bahin sa palibot ug kuhaa og litrato.",
  },
  {
    title: "Ilista ang nakolekta",
    instruction: "Ilista ang nakolekta nga materyales kon andam na sa Merkado.",
  },
  {
    title: "Tan-awa ang Agihan",
    instruction: "Ablihi ang Agihan ug tan-awa ang Smart Usabin.",
  },
  {
    title: "Ipadayon ang padayon",
    instruction: "Buhata ang hagit karon aron magpadayon ang padayon.",
  },
  {
    title: "Lainlaina og sakto",
    instruction:
      "Lainlaina og sakto: lainlaina una ang PET, HDPE, PP, papel, ug nahibilin. Unya pamatud-i sa Pag-ila.",
  },
  {
    title: "I-uli ang botelya",
    instruction: "Ihipos ang PET botelya ug ayaw isagol sa ubang basura.",
  },
  {
    title: "Isumbong kon sayop",
    instruction: "Kon sayop ang resulta sa Pag-ila, isumbong ang saktong ngalan.",
  },
  {
    title: "Bantayi ang puno",
    instruction: "Tan-awa kon puno na ang Smart Usabin sa dili pa maghulog.",
  },
  {
    title: "Ayaw sunoga",
    instruction: "Ayaw sunoga ang plastik. Ihatod kini sa hustong agihan.",
  },
  {
    title: "I-andam ang kilo",
    instruction: "Timbanga o banabanaa ang kilo sa nalain nga materyales.",
  },
  {
    title: "Dapita ang silingan",
    instruction: "Dapita ang silingan sa usa ka gamay nga buhat sa USAB.",
  },
  {
    title: "Tan-awa ang Bunga",
    instruction: "Tan-awa ang Bunga ug ang premyo nga kaya nimong kuhaon.",
  },
  {
    title: "Basaha ang Pagpukaw",
    instruction: "Basaha ang Pagpukaw ug tan-awa ang epekto sa komunidad.",
  },
  {
    title: "Pilia ang Duyog",
    instruction: "Pilia ang usa ka Duyog nga dalan ug basaha ang pahibalo sa pagtugot.",
  },
  {
    title: "Hugasi og uga",
    instruction: "Human hugasi, paugaha ang sudlanan sa dili pa tipigan.",
  },
  {
    title: "Ibulag ang pelikula",
    instruction: "Ibulag ang nipis nga plastik gikan sa gahi nga plastik.",
  },
  {
    title: "Ihipos ang karton",
    instruction: "Pilia ug ihipos ang uga nga karton.",
  },
  {
    title: "I-scan pag-usab",
    instruction: "I-scan ang laing butang ug sunda ang Bisaya nga instruksyon.",
  },
  {
    title: "Tabangi sa paglimpyo",
    instruction: "Apil o tabang sa gamay nga paglimpyo sa barangay o eskwelahan.",
  },
  {
    title: "Ilista sa Merkado",
    instruction: "Kon naa kay igo nga kilo, pag-andam og listahan sa Merkado.",
  },
  {
    title: "Bantayi ang nahimo",
    instruction: "Tan-awa pila na ka kwalipikadong adlaw ang imong naabot.",
  },
  {
    title: "Gamita ang freeze",
    instruction: "Kon dili ka makasubmit, tan-awa kon naa pa kay freeze sa padayon.",
  },
  {
    title: "Usba ang datos",
    instruction: "Tan-awa ang imong datos ug siguroha nga sakto ang sakop.",
  },
  {
    title: "Pangutana sa kasosyo",
    instruction: "Tan-awa unsa nga materyales ang gikinahanglan sa kasosyo.",
  },
  {
    title: "Ihatod sa Smart Usabin",
    instruction: "Ihatod ang gidawat nga materyales sa Smart Usabin.",
  },
  {
    title: "Kuhaa og tin-aw nga litrato",
    instruction: "Kuhaa og tin-aw nga litrato sa imong buhat karon.",
  },
  {
    title: "Nahuman ang hagit",
    instruction: "Padayon hangtod sa adlaw 35 ug kompletoha ang hagit.",
  },
  {
    title: "Tan-awa ang balik-balik",
    instruction: "Hinumdomi: buhat, subay, kolektaha, balika.",
  },
  {
    title: "I-andam ang katapusan",
    instruction: "Andama ang nahibiling mga adlaw sa Uswag.",
  },
  {
    title: "Ipakita ang epekto",
    instruction: "Tan-awa ang Pagpukaw ug i-istorya ang imong nabuhat kon tugotan.",
  },
  {
    title: "Limpyo nga listahan",
    instruction: "Siguroha nga limpyo ug uga ang materyales sa listahan.",
  },
  {
    title: "Bantayi ang kilo",
    instruction: "Tan-awa ang kilo sa pundok ug sa hangyo sa kasosyo.",
  },
  {
    title: "Tabangi ang Smart Usabin",
    instruction: "Isumbong sa koordineytor kon puno na ang Smart Usabin.",
  },
  {
    title: "Padayon hangtod 44",
    instruction: "Buhata ang hagit karon padulong sa kompleto nga Uswag.",
  },
  {
    title: "Usa na ka adlaw",
    instruction: "Usa na lang ka adlaw. Kompletoha ang litrato.",
  },
  {
    title: "Kompleto ang Uswag",
    instruction: "Kompletoha ang ika-44 nga adlaw ug tan-awa ang imong Bunga.",
  },
];

async function upsertUser(input: {
  email: string;
  name: string;
  role: "MEMBER" | "PARTNER" | "COORDINATOR" | "ADMIN";
  affiliationType: "HOUSEHOLD" | "SCHOOL" | "BARANGAY" | "PARTNER";
  orgLabel: string;
  birthDate?: Date;
  consentStatus?: "NOT_REQUIRED" | "PENDING" | "GRANTED";
  passwordHash: string;
}) {
  return db.user.upsert({
    where: { email: input.email },
    update: {
      name: input.name,
      role: input.role,
      affiliationType: input.affiliationType,
      orgLabel: input.orgLabel,
      birthDate: input.birthDate,
      consentStatus: input.consentStatus ?? "NOT_REQUIRED",
      passwordHash: input.passwordHash,
    },
    create: {
      email: input.email,
      name: input.name,
      role: input.role,
      affiliationType: input.affiliationType,
      orgLabel: input.orgLabel,
      birthDate: input.birthDate,
      consentStatus: input.consentStatus ?? "NOT_REQUIRED",
      passwordHash: input.passwordHash,
    },
  });
}

async function main() {
  if (journeyDays.length !== journeyLength) {
    throw new Error(`Seed must include ${journeyLength} journey days`);
  }

  const passwordHash = await hash(demoPassword, 12);

  const juan = await upsertUser({
    email: "juan@usab.local",
    name: "Juan",
    role: "MEMBER",
    affiliationType: "BARANGAY",
    orgLabel: "Socorro",
    passwordHash,
  });
  const household = await upsertUser({
    email: "panimalay@usab.local",
    name: "Ana sa Panimalay",
    role: "MEMBER",
    affiliationType: "HOUSEHOLD",
    orgLabel: "Purok 2",
    passwordHash,
  });
  const student = await upsertUser({
    email: "estudyante@usab.local",
    name: "Luis Estudyante",
    role: "MEMBER",
    affiliationType: "SCHOOL",
    orgLabel: "Socorro National High School",
    birthDate: new Date("2012-06-15T00:00:00.000Z"),
    consentStatus: "PENDING",
    passwordHash,
  });
  const partner = await upsertUser({
    email: "partner@usab.local",
    name: "Mara Recycler",
    role: "PARTNER",
    affiliationType: "PARTNER",
    orgLabel: "Socorro Recovery Partner",
    passwordHash,
  });
  await upsertUser({
    email: "coordinator@usab.local",
    name: "Coordinator USAB",
    role: "COORDINATOR",
    affiliationType: "BARANGAY",
    orgLabel: "Socorro",
    passwordHash,
  });
  const admin = await upsertUser({
    email: "admin@usab.local",
    name: "Admin USAB",
    role: "ADMIN",
    affiliationType: "BARANGAY",
    orgLabel: "Socorro",
    passwordHash,
  });

  const startsOn = new Date("2026-01-05T00:00:00.000Z");
  const endsOn = new Date("2026-02-17T00:00:00.000Z");
  const existingJourney =
    (await db.journey.findFirst({ where: { name: journeyName } })) ??
    (await db.journey.findFirst({ where: { name: previousJourneyName } }));
  const journey = existingJourney
    ? await db.journey.update({
        where: { id: existingJourney.id },
        data: { name: journeyName, startsOn, endsOn },
      })
    : await db.journey.create({
        data: { name: journeyName, startsOn, endsOn },
      });

  for (const [index, day] of journeyDays.entries()) {
    const dayNumber = index + 1;
    await db.journeyDay.upsert({
      where: {
        journeyId_dayNumber: { journeyId: journey.id, dayNumber },
      },
      update: {
        title: day.title,
        instruction: day.instruction,
        bungaReward: 10,
      },
      create: {
        journeyId: journey.id,
        dayNumber,
        title: day.title,
        instruction: day.instruction,
        bungaReward: 10,
      },
    });
  }

  const catalog = [
    {
      itemName: "Botelya nga PET",
      resinCode: "PET #1",
      material: "PET",
      pathway: "Ihatod sa Smart Usabin",
      instructions: "Hugasi, paugaha, ug ibulag ang PET botelya.",
    },
    {
      itemName: "PETE nga botelya",
      resinCode: "PETE #1",
      material: "PETE",
      pathway: "Ihatod sa Smart Usabin",
      instructions: "PETE ug PET pareho nga agihan. Ibulag gikan sa ubang plastik.",
    },
    {
      itemName: "Flexible plastic film",
      resinCode: "Flexible Plastic Film",
      material: "Film",
      pathway: "Ihatod sa Smart Usabin",
      instructions: "Ihipos ang uga nga film. Ayaw isagol sa basa nga basura.",
    },
    {
      itemName: "Sudlanan nga HDPE",
      resinCode: "HDPE #2",
      material: "HDPE",
      pathway: "Merkado o recycling partner",
      instructions: "Hugasi ang HDPE ug ihipos nga uga.",
    },
    {
      itemName: "Tasa o sudlanan nga PP",
      resinCode: "PP #5",
      material: "PP",
      pathway: "Merkado o recycling partner",
      instructions: "Ibulag ang PP ug kuhaa ang nahibilin nga pagkaon.",
    },
    {
      itemName: "Karton",
      resinCode: "PAPER",
      material: "Karton",
      pathway: "Ihatod sa uga nga tagoanan",
      instructions: "Pilia ang uga nga karton. Ayaw iapil ang basa.",
    },
  ];

  for (const item of catalog) {
    const existing = await db.wasteCatalogItem.findFirst({
      where: { itemName: item.itemName, resinCode: item.resinCode },
    });
    if (existing) {
      await db.wasteCatalogItem.update({
        where: { id: existing.id },
        data: { ...item, active: true },
      });
    } else {
      await db.wasteCatalogItem.create({ data: item });
    }
  }

  const binData = {
    name: "Smart Usabin #001",
    lat: 9.6214,
    lng: 125.9668,
    acceptedMaterials: ["PET #1", "PETE #1", "Flexible Plastic Film"],
    fillPercent: 35,
    collectionStatus: "NORMAL" as const,
    mode: "PILOT" as const,
  };
  const existingBin = await db.recoveryPoint.findFirst({
    where: { name: "Smart Usabin #001" },
  });
  if (existingBin) {
    await db.recoveryPoint.update({
      where: { id: existingBin.id },
      data: binData,
    });
  } else {
    await db.recoveryPoint.create({ data: binData });
  }

  const batches = [
    {
      sellerId: juan.id,
      title: "Hugpong nga PET botelya",
      resinOrType: "PET #1",
      weightKg: "12.50",
      condition: "Limpyo ug uga",
      locationLabel: "Socorro",
    },
    {
      sellerId: household.id,
      title: "Karton gikan sa panimalay",
      resinOrType: "Karton",
      weightKg: "6.00",
      condition: "Uga",
      locationLabel: "Purok 2",
    },
  ];

  for (const batch of batches) {
    const existing = await db.materialBatch.findFirst({
      where: { sellerId: batch.sellerId, title: batch.title },
    });
    const data = { ...batch, photoUrl, status: "LISTED" as const };
    if (existing) {
      await db.materialBatch.update({ where: { id: existing.id }, data });
    } else {
      await db.materialBatch.create({ data });
    }
  }

  const requests = [
    {
      partnerId: partner.id,
      wantedMaterial: "PET #1",
      remainingKg: "40.00",
      condition: "Limpyo ug uga",
    },
    {
      partnerId: partner.id,
      wantedMaterial: "Karton",
      remainingKg: "25.00",
      condition: "Uga",
    },
  ];

  for (const request of requests) {
    const existing = await db.materialRequest.findFirst({
      where: {
        partnerId: request.partnerId,
        wantedMaterial: request.wantedMaterial,
      },
    });
    const data = { ...request, status: "OPEN" as const };
    if (existing) {
      await db.materialRequest.update({ where: { id: existing.id }, data });
    } else {
      await db.materialRequest.create({ data });
    }
  }

  const milestones = [
    { code: "NAGBUGSOD", dayThreshold: 7, label: "Nagbugsod" },
    { code: "NAGPADAYON", dayThreshold: 15, label: "Nagpadayon" },
    { code: "NAANDAN", dayThreshold: 30, label: "Naandan" },
    { code: "CHALLENGE_COMPLETE", dayThreshold: 35, label: "Nahuman ang hagit" },
    { code: "FULL_JOURNEY", dayThreshold: journeyLength, label: "Kompleto ang Uswag" },
  ];

  for (const milestone of milestones) {
    await db.bungaMilestone.upsert({
      where: { code: milestone.code },
      update: {
        dayThreshold: milestone.dayThreshold,
        label: milestone.label,
      },
      create: milestone,
    });
  }

  const vouchers = [
    { name: "Kit sa paglainlain", cost: 40, stock: 20 },
    { name: "Tasa sa eskwelahan", cost: 60, stock: 15 },
    { name: "Pass sa cleanup day", cost: 80, stock: 10 },
  ];

  for (const voucher of vouchers) {
    const existing = await db.voucher.findFirst({
      where: { name: voucher.name },
    });
    const data = { ...voucher, active: true };
    if (existing) {
      await db.voucher.update({ where: { id: existing.id }, data });
    } else {
      await db.voucher.create({ data });
    }
  }

  const duyogPaths = [
    {
      slug: "community-cleanups",
      title: "Cleanup sa komunidad",
      body: "Apil sa cleanup sa barangay. Magdala og sako, guwantis, ug andam mohipos.",
      consentNote:
        "Kon ubos 18, kinahanglan ang pagtugot sa ginikanan o eskwelahan sa dili pa moapil.",
    },
    {
      slug: "youth-initiatives",
      title: "Inisyatibo sa kabatan-onan",
      body: "Tabang sa youth team sa pagtudlo og saktong paglainlain sa eskwelahan.",
      consentNote:
        "Ang estudyante kinahanglan og pagtugot sa ginikanan o eskwelahan.",
    },
    {
      slug: "smart-usabin-support",
      title: "Suporta sa Smart Usabin",
      body: "Tabang sa pagbantay sa bin, paglimpyo sa palibot, ug pag-istorya sa accepted materials.",
      consentNote:
        "Ayaw pagkuha og litrato sa uban kon walay pagtugot.",
    },
    {
      slug: "recycling-programs",
      title: "Programa sa recycling",
      body: "Isumpay ang nalain nga materyales ngadto sa recovery partner.",
      consentNote:
        "Ihatag lang ang materyales nga limpyo ug uga.",
    },
    {
      slug: "partnerships",
      title: "Pakigtambayayong",
      body: "Pakig-istorya alang sa eskwelahan, barangay, o negosyo nga gustong motabang.",
      consentNote:
        "Ang inquiry dili dayon magpasabot og kontrata. Hulata ang tubag sa coordinator.",
    },
  ];

  for (const path of duyogPaths) {
    await db.duyogPath.upsert({
      where: { slug: path.slug },
      update: {
        title: path.title,
        body: path.body,
        consentNote: path.consentNote,
      },
      create: path,
    });
  }

  const pulsePosts = [
    {
      title: "Nagpadayon ang Uswag",
      body: "Si Juan mipadayon sa Uswag karong semanaha.",
      kind: "STREAK" as const,
      authorId: juan.id,
    },
    {
      title: "Padayon sa estudyante",
      body: "Usa ka estudyante ang mipadayon sa Uswag.",
      kind: "STREAK" as const,
      authorId: student.id,
    },
    {
      title: "Limpyo sa barangay",
      body: "Nahuman ang limpyo ug nahipos ang nalain nga materyales.",
      kind: "CLEANUP" as const,
      authorId: admin.id,
    },
    {
      title: "Nakolekta sa Smart Usabin",
      body: "Nadawat sa Smart Usabin #001 ang PET ug nipis nga plastik.",
      kind: "RECOVERY" as const,
      authorId: admin.id,
    },
    {
      title: "Pahibalo sa piloto",
      body: "Padayon ang piloto sa USAB sa Socorro. Tan-awa ang Agihan para sa Smart Usabin.",
      kind: "NOTICE" as const,
      authorId: admin.id,
    },
  ];

  const legacyPulseTitles: Record<string, string> = {
    "Nagpadayon ang Uswag": "Nagpadayon ang streak",
    "Padayon sa estudyante": "Streak sa estudyante",
    "Limpyo sa barangay": "Cleanup sa barangay",
  };

  for (const post of pulsePosts) {
    const existing = await db.pulsePost.findFirst({
      where: {
        title: { in: [post.title, legacyPulseTitles[post.title]].filter(Boolean) },
      },
    });
    const data = {
      ...post,
      publishedAt: new Date("2026-01-10T08:00:00.000Z"),
    };
    if (existing) {
      await db.pulsePost.update({ where: { id: existing.id }, data });
    } else {
      await db.pulsePost.create({ data });
    }
  }

  const notifications = [
    {
      userId: juan.id,
      title: "Misaka ang padayon",
      body: "Misaka ang imong padayon human sa kwalipikadong adlaw.",
    },
    {
      userId: juan.id,
      title: "Imbitasyon sa limpyo",
      body: "Adunay limpyo sa barangay. Tan-awa ang Duyog kon gusto kang moapil.",
    },
    {
      userId: household.id,
      title: "Misaka ang padayon",
      body: "Misaka ang imong padayon human sa kwalipikadong adlaw.",
    },
  ];

  const legacyNotificationTitles: Record<string, string> = {
    "Misaka ang padayon": "Na-update ang streak",
    "Imbitasyon sa limpyo": "Imbitasyon sa cleanup",
  };

  for (const item of notifications) {
    const existing = await db.notification.findFirst({
      where: {
        userId: item.userId,
        title: {
          in: [item.title, legacyNotificationTitles[item.title]].filter(Boolean),
        },
      },
    });
    if (existing) {
      await db.notification.update({
        where: { id: existing.id },
        data: { title: item.title, body: item.body, readAt: null },
      });
    } else {
      await db.notification.create({ data: item });
    }
  }

  const settings = {
    scanPoints: 2,
    dailyScanCap: 5,
    defaultDayBunga: 10,
    maxMatchBunga: 20,
    freezeGrantLimit: 2,
  };
  const existingSettings = await db.pilotSetting.findFirst();
  if (existingSettings) {
    await db.pilotSetting.update({
      where: { id: existingSettings.id },
      data: settings,
    });
  } else {
    await db.pilotSetting.create({ data: settings });
  }

  const manilaToday = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const dayMs = 24 * 60 * 60 * 1000;
  const todayStart = new Date(`${manilaToday}T08:00:00+08:00`);

  await db.user.update({
    where: { id: juan.id },
    data: {
      streakDays: 12,
      freezeCount: 2,
      lastQualifyingOn: new Date(todayStart.getTime() - dayMs),
    },
  });

  const memberProgress = [
    { userId: juan.id, currentDay: 13, qualifyingDays: 12 },
    { userId: household.id, currentDay: 1, qualifyingDays: 0 },
    { userId: student.id, currentDay: 1, qualifyingDays: 0 },
  ];

  for (const item of memberProgress) {
    await db.journeyProgress.upsert({
      where: {
        userId_journeyId: { userId: item.userId, journeyId: journey.id },
      },
      update: {
        currentDay: item.currentDay,
        qualifyingDays: item.qualifyingDays,
      },
      create: {
        userId: item.userId,
        journeyId: journey.id,
        currentDay: item.currentDay,
        qualifyingDays: item.qualifyingDays,
      },
    });
  }

  const juanDays = await db.journeyDay.findMany({
    where: { journeyId: journey.id, dayNumber: { lte: 12 } },
    orderBy: { dayNumber: "asc" },
    select: { id: true, dayNumber: true, bungaReward: true },
  });

  for (const day of juanDays) {
    const createdAt = new Date(
      todayStart.getTime() - (13 - day.dayNumber) * dayMs,
    );
    await db.daySubmission.upsert({
      where: {
        userId_journeyDayId: { userId: juan.id, journeyDayId: day.id },
      },
      update: {
        photoUrl,
        note: "Litrato sa seed.",
        status: "APPROVED",
        reviewedById: admin.id,
        createdAt,
      },
      create: {
        userId: juan.id,
        journeyDayId: day.id,
        photoUrl,
        note: "Litrato sa seed.",
        status: "APPROVED",
        reviewedById: admin.id,
        createdAt,
      },
    });
    const existingBunga = await db.bungaTransaction.findFirst({
      where: { userId: juan.id, sourceType: "DAY", sourceId: day.id },
    });
    if (!existingBunga) {
      await db.bungaTransaction.create({
        data: {
          userId: juan.id,
          points: day.bungaReward,
          reason: "Kwalipikadong adlaw sa Uswag",
          sourceType: "DAY",
          sourceId: day.id,
        },
      });
    }
  }

  const day13 = await db.journeyDay.findFirst({
    where: { journeyId: journey.id, dayNumber: 13 },
  });
  const juanProgress = await db.journeyProgress.findUnique({
    where: {
      userId_journeyId: { userId: juan.id, journeyId: journey.id },
    },
  });
  const bin = await db.recoveryPoint.findFirst({
    where: { name: "Smart Usabin #001" },
  });
  const userCount = await db.user.count();
  const dayCount = await db.journeyDay.count({
    where: { journeyId: journey.id },
  });

  if (userCount < 6) throw new Error("Seed users missing");
  if (dayCount !== journeyLength) throw new Error("Journey days missing");
  if (day13?.title !== "Lainlaina og sakto") {
    throw new Error("Day 13 title is not Lainlaina og sakto");
  }
  if (juanProgress?.currentDay !== 13 || juanProgress.qualifyingDays !== 12) {
    throw new Error("Juan Day 13 progress missing");
  }
  if (
    !bin ||
    !["PET #1", "PETE #1", "Flexible Plastic Film"].every((item) =>
      bin.acceptedMaterials.includes(item),
    )
  ) {
    throw new Error("Smart Usabin #001 accepted materials missing");
  }

  console.log("Seed complete");
  console.log("Demo password for seeded users: usab1234");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
