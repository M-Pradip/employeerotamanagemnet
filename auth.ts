import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators";
import type { DefaultSession } from "next-auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const employee = await prisma.employee.findUnique({
          where: { email: parsed.data.email },
        });

        if (!employee) return null;

        const ok = await compare(parsed.data.password, employee.password);
        if (!ok) return null;

        return {
          id: employee.id,
          name: employee.fullName,
          email: employee.email,
          role: employee.role,
          department: employee.department ?? "",
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.department = user.department;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = (token.role as "Manager" | "Employee") ?? "Employee";
        session.user.department = (token.department as string | undefined) ?? "";
      }
      return session;
    },
  },
});

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "Manager" | "Employee";
      department?: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: "Manager" | "Employee";
    department?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: "Manager" | "Employee";
    department?: string;
  }
}
