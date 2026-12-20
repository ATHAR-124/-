import type { DefaultSession } from "next-auth";

type AppRole = "MEMBER" | "INSTRUCTOR" | "ADMIN" | "SUPER_ADMIN";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: AppRole;
      tokenVersion: number;
      mustChangePassword: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    role: AppRole;
    tokenVersion?: number;
    mustChangePassword?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: AppRole;
    tokenVersion?: number;
    mustChangePassword?: boolean;
  }
}
