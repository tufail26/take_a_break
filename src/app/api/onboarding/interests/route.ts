import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { interestsSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = interestsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid interests" },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: { interests: parsed.data.interests },
      select: { id: true, interests: true },
    });

    return NextResponse.json({ interests: updated.interests });
  } catch (error) {
    console.error("Save interests error:", error);
    return NextResponse.json(
      { error: "Unable to save interests." },
      { status: 500 }
    );
  }
}
