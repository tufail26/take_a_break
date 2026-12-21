import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { onboardingProfileSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = onboardingProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile details" },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        legalFirstName: parsed.data.legalFirstName,
        legalLastName: parsed.data.legalLastName,
        dob: new Date(`${parsed.data.dob}T00:00:00Z`),
        termsAcceptedAt: new Date(),
      },
      select: {
        id: true,
        legalFirstName: true,
        legalLastName: true,
        dob: true,
        termsAcceptedAt: true,
      },
    });

    return NextResponse.json({ profile: updated });
  } catch (error) {
    console.error("Onboarding profile error:", error);
    return NextResponse.json(
      { error: "Could not save profile details." },
      { status: 500 }
    );
  }
}
