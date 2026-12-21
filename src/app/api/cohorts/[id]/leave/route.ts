import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const cohort = await prisma.cohort.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    select: { id: true, capacity: true },
  });

  if (!cohort) {
    return NextResponse.json({ error: "Cohort not found" }, { status: 404 });
  }

  await prisma.cohortMember.deleteMany({
    where: { cohortId: cohort.id, userId: session.user.id },
  });

  const memberCount = await prisma.cohortMember.count({
    where: { cohortId: cohort.id },
  });

  return NextResponse.json({
    joined: false,
    memberCount,
    capacity: cohort.capacity,
  });
}
