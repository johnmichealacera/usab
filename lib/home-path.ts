import type { UserRole } from "@/generated/prisma/client";

export function homePathForRole(role: UserRole) {
  if (role === "COORDINATOR" || role === "ADMIN") return "/admin";
  if (role === "PARTNER") return "/partner";
  return "/home";
}
