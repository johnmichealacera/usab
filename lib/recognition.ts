import type { ConsentStatus } from "@/generated/prisma/client";

export function publicAuthorName(author: {
  name: string;
  consentStatus: ConsentStatus;
  hideRecognition: boolean;
} | null) {
  if (!author) return null;
  if (author.hideRecognition || author.consentStatus === "PENDING") return null;
  return author.name;
}
