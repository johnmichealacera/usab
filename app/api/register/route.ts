import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { copy } from "@/lib/copy";
import { isUnder18, parseBirthDate } from "@/lib/age";
import { phTodayIsoDate } from "@/lib/ph-time";

const registerSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().pipe(z.email()),
  password: z.string().min(8),
  affiliationType: z.enum(["HOUSEHOLD", "SCHOOL", "BARANGAY"]),
  orgLabel: z.string().trim().min(1).optional(),
  birthDate: z.iso.date(),
  consentStatus: z.enum(["NOT_REQUIRED", "PENDING", "GRANTED"]).optional(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: copy.auth.invalidInput }, { status: 400 });
  }

  const { name, email, password, affiliationType, orgLabel, birthDate, consentStatus } =
    parsed.data;

  if (birthDate < "1900-01-01" || birthDate > phTodayIsoDate()) {
    return NextResponse.json({ error: copy.auth.invalidInput }, { status: 400 });
  }

  const parsedBirthDate = parseBirthDate(birthDate);
  const under18 = isUnder18(parsedBirthDate);

  if (under18 && consentStatus !== "GRANTED" && consentStatus !== "PENDING") {
    return NextResponse.json(
      { error: copy.auth.consentRequired },
      { status: 400 },
    );
  }

  const normalizedEmail = email.toLowerCase();
  const existing = await db.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existing) {
    return NextResponse.json({ error: copy.auth.emailTaken }, { status: 409 });
  }

  const user = await db.user.create({
    data: {
      name,
      email: normalizedEmail,
      passwordHash: await hash(password, 12),
      role: "MEMBER",
      affiliationType,
      orgLabel,
      birthDate: parsedBirthDate,
      consentStatus: under18 ? consentStatus : "NOT_REQUIRED",
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      consentStatus: true,
    },
  });

  return NextResponse.json(user, { status: 201 });
}
