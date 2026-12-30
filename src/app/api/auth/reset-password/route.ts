import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const resetSchema = z.object({
  token: z.string().trim().min(32, "Invalid reset token.").max(128),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be 72 characters or fewer."),
});

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function GET(req: NextRequest) {
  const rawToken = req.nextUrl.searchParams.get("token")?.trim();
  if (!rawToken || rawToken.length < 32 || rawToken.length > 128) {
    return NextResponse.json(
      { valid: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    select: { id: true, expiresAt: true },
  });

  if (!record || record.expiresAt <= new Date()) {
    if (record) {
      await prisma.passwordResetToken
        .deleteMany({ where: { id: record.id } })
        .catch(() => {});
    }
    return NextResponse.json(
      { valid: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { valid: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input." },
      { status: 400 }
    );
  }

  const tokenHash = hashToken(parsed.data.token);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, expiresAt: true },
  });

  if (!record || record.expiresAt <= new Date()) {
    if (record) {
      await prisma.passwordResetToken
        .deleteMany({ where: { id: record.id } })
        .catch(() => {});
    }
    return NextResponse.json(
      { error: "This reset link is invalid or has expired. Please request a new one." },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  try {
    await prisma.$transaction(async (tx) => {
      // Consume token atomically first to prevent parallel reuse.
      const consumed = await tx.passwordResetToken.deleteMany({
        where: { id: record.id, expiresAt: { gt: new Date() } },
      });
      if (consumed.count !== 1) {
        throw new Error("TOKEN_ALREADY_USED");
      }

      await tx.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      });

      await tx.passwordResetToken.deleteMany({
        where: { userId: record.userId },
      });
    });
  } catch (err) {
    if (err instanceof Error && err.message === "TOKEN_ALREADY_USED") {
      return NextResponse.json(
        { error: "This reset link has already been used or expired." },
        { status: 400 }
      );
    }
    throw err;
  }

  return NextResponse.json({ ok: true });
}
