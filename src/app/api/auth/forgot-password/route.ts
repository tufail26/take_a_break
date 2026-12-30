import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isSmtpConfigured, sendPasswordResetEmail } from "@/lib/mail";

export const runtime = "nodejs";

const schema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

const GENERIC_MESSAGE =
  "If an account exists for that email, we sent a password reset link.";
const TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes
const COOLDOWN_MS = 60 * 1000; // 60 seconds per account

function resolveAppOrigin(req: NextRequest): string {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.AUTH_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return req.nextUrl.origin;
}

export async function POST(req: NextRequest) {
  if (!isSmtpConfigured() && process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Password reset email is not configured on the server yet." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid email address." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, isSeedTraveler: true },
  });

  // Always return a generic 200 to prevent account enumeration.
  if (!user || user.isSeedTraveler) {
    return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
  }

  const recentToken = await prisma.passwordResetToken.findFirst({
    where: {
      userId: user.id,
      createdAt: { gt: new Date(Date.now() - COOLDOWN_MS) },
    },
    select: { id: true },
  });

  if (recentToken) {
    return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

  const created = await prisma.$transaction(async (tx) => {
    await tx.passwordResetToken.deleteMany({ where: { userId: user.id } });
    return tx.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
      select: { id: true },
    });
  });

  const resetUrl = `${resolveAppOrigin(req)}/reset-password?token=${rawToken}`;

  try {
    await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });
  } catch (err) {
    console.error("Failed to send password reset email:", err);
    await prisma.passwordResetToken
      .deleteMany({ where: { id: created.id } })
      .catch(() => {});
    return NextResponse.json(
      { error: "Could not send reset email right now. Please try again shortly." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
}
