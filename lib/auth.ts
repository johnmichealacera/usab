import type { NextAuthOptions, Session } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { db } from "@/lib/db";
import { copy } from "@/lib/copy";
import type { UserRole } from "@/generated/prisma/client";

export type AppRole = UserRole;

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/sign-in" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;

        if (!email || !password) {
          throw new Error(copy.auth.invalidCredentials);
        }

        let user;
        try {
          user = await db.user.findUnique({ where: { email } });
        } catch {
          throw new Error(copy.state.error);
        }
        if (!user) {
          throw new Error(copy.auth.invalidCredentials);
        }

        if (user.status === "SUSPENDED") {
          throw new Error(copy.auth.suspended);
        }

        const isValid = await compare(password, user.passwordHash);
        if (!isValid) {
          throw new Error(copy.auth.invalidCredentials);
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
};

export function getAuthSession() {
  return getServerSession(authOptions);
}

export function assertRole(session: Session | null, roles: AppRole[]) {
  if (!session?.user) {
    throw new Error(copy.auth.unauthorized);
  }

  if (!roles.includes(session.user.role)) {
    throw new Error(copy.auth.forbidden);
  }
}
