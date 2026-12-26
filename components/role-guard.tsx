import { requireRole } from "@/lib/require-role";
import type { AppRole } from "@/lib/auth";

export async function RoleGuard({
  roles,
  children,
}: {
  roles: AppRole[];
  children: React.ReactNode;
}) {
  await requireRole(roles);
  return children;
}
