import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import type { KycStatus } from "@prisma/client";
import { prisma } from "./prisma";
import { loginSchema } from "./validators";

export const isGoogleAuthEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
);

const providers = [
  Credentials({
    name: "Email and Password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(rawCredentials) {
      const parsed = loginSchema.safeParse(rawCredentials);
      if (!parsed.success) return null;

      const user = await prisma.user.findUnique({
        where: { email: parsed.data.email },
      });

      if (!user || !user.passwordHash) return null;

      const isValid = await bcrypt.compare(
        parsed.data.password,
        user.passwordHash
      );
      if (!isValid) return null;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
      };
    },
  }),
  ...(isGoogleAuthEnabled
    ? [
        Google({
          clientId: process.env.AUTH_GOOGLE_ID,
          clientSecret: process.env.AUTH_GOOGLE_SECRET,
        }),
      ]
    : []),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  session: { strategy: "jwt" },
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const email = user.email.toLowerCase();
        await prisma.user.upsert({
          where: { email },
          update: {
            image: user.image ?? undefined,
          },
          create: {
            email,
            name: user.name || email.split("@")[0],
            image: user.image ?? null,
            emailVerified: new Date(),
          },
        });
      }
      return true;
    },
    async jwt({ token, user, trigger }) {
      const shouldRefresh =
        Boolean(user) || trigger === "update" || !token.sub;

      if (shouldRefresh) {
        const lookupEmail =
          user?.email?.toLowerCase() ?? token.email?.toLowerCase();
        const lookupId = user?.id ?? token.sub;

        if (lookupId || lookupEmail) {
          const dbUser = await prisma.user.findFirst({
            where: lookupId
              ? {
                  OR: [
                    { id: lookupId },
                    ...(lookupEmail ? [{ email: lookupEmail }] : []),
                  ],
                }
              : { email: lookupEmail! },
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              kycStatus: true,
              interests: true,
            },
          });
          if (dbUser) {
            token.sub = dbUser.id;
            token.name = dbUser.name;
            token.email = dbUser.email;
            token.picture = dbUser.image;
            token.kycStatus = dbUser.kycStatus;
            token.interests = dbUser.interests;
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.name = (token.name as string) ?? session.user.name;
        session.user.email = (token.email as string) ?? session.user.email;
        session.user.image = (token.picture as string | null) ?? null;
        session.user.kycStatus =
          (token.kycStatus as KycStatus) ?? "NOT_STARTED";
        session.user.interests = Array.isArray(token.interests)
          ? (token.interests as string[])
          : [];
      }
      return session;
    },
  },
});
