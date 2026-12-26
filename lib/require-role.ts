import { redirect } from "next/navigation";
import { getAuthSession, type AppRole } from "@/lib/auth";
import { homePathForRole } from "@/lib/home-path";

export async function requireRole(roles: AppRole[]) {
  const session = await getAuthSession();

  if (!session?.user) {
    redirect("/sign-in");
  }

  if (!roles.includes(session.user.role)) {
    redirect(homePathForRole(session.user.role));
  }

  return session;
}
