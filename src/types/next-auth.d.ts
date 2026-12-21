import type { DefaultSession } from "next-auth";
import type { KycStatus } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      kycStatus: KycStatus;
      interests: string[];
    } & DefaultSession["user"];
  }
}
